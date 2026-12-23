"""Export the earlier feature videos from local source shots and overlays.

Run in a separate media environment. The website build uses finished assets.
"""
from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path
import subprocess

import av
import imageio_ffmpeg
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
DATA = json.loads((ROOT / 'src/data/showcase.json').read_text())
CAPTIONS = json.loads((ROOT / 'src/data/captions.json').read_text())
RESAMPLE = Image.Resampling.LANCZOS


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--sources', type=Path, required=True)
    parser.add_argument('--overlays', type=Path, required=True)
    parser.add_argument('--public', type=Path, default=ROOT / 'public')
    parser.add_argument('--posters-only', action='store_true')
    parser.add_argument('--applications-only', action='store_true')
    parser.add_argument('--manifest-only', action='store_true')
    parser.add_argument('--review', type=Path)
    args = parser.parse_args()
    if any(d.get('role') in ('story', 'trailer') for d in DATA['demos']):
        raise ValueError('This exporter supports the earlier feature-video catalog. For the current walkthroughs, follow the asset-update process in MEDIA.md.')
    source = args.sources.resolve()
    public = args.public.resolve()
    work = source / 'edits'
    work.mkdir(exist_ok=True)
    for folder in ['posters', 'video', 'captions']:
        (public / 'media' / folder).mkdir(parents=True, exist_ok=True)
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    native = lambda name: source / 'native-video' / f'{name}.mp4'
    destination = lambda name: public / next(d['video'] for d in DATA['demos'] if d['id'] == name)

    def run(arguments):
        with (work / 'export.log').open('ab') as log:
            subprocess.run([ffmpeg, '-hide_banner', '-loglevel', 'warning', '-y',
                            '-filter_complex_threads', '2', *map(str, arguments)],
                           stdout=log, stderr=log, check=True)

    def encoding(length, output):
        return ['-t', str(length), '-r', '24', '-c:v', 'libx264', '-preset', 'medium',
                '-crf', '20', '-pix_fmt', 'yuv420p', '-threads', '2', '-c:a', 'aac',
                '-b:a', '128k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart',
                '-metadata', 'comment=EverWorld product walkthrough; generated footage and interface animation', str(output)]

    def combine(name, pieces, overlay=True):
        # Each piece is (file, source start, source duration, output duration).
        inputs, filters, labels = [], [], []
        length = sum(item[3] for item in pieces)
        for index, (file, start, duration, target) in enumerate(pieces):
            inputs += ['-i', str(file)]
            ratio = target / duration
            filters.append(f'[{index}:v]trim=start={start}:duration={duration},setpts=(PTS-STARTPTS)*{ratio},fps=24,scale=1280:720:flags=lanczos,setsar=1[v{index}]')
            filters.append(f'[{index}:a]atrim=start={start}:duration={duration},asetpts=PTS-STARTPTS,atempo={1/ratio},aresample=48000,apad,atrim=duration={target}[a{index}]')
            labels.append(f'[v{index}][a{index}]')
        filters.append(''.join(labels) + f'concat=n={len(pieces)}:v=1:a=1[joined][audio]')
        if overlay:
            inputs += ['-i', str(args.overlays / f'{name}.png')]
            filters.append(f'[joined][{len(pieces)}:v]overlay=0:0:format=auto,format=yuv420p[video]')
        else:
            filters.append('[joined]format=yuv420p[video]')
        output = destination(name)
        run(inputs + ['-filter_complex', ';'.join(filters), '-map', '[video]', '-map', '[audio]'] + encoding(length, output))
        print(f'Exported {name}: {length:g}s', flush=True)
        return output

    def image(name):
        return Image.open(source / 'images' / name).convert('RGB').resize((1536, 864), RESAMPLE)

    def split(left, right, fraction=0.5):
        result = right.copy()
        x = round(result.width * fraction)
        result.paste(left.crop((0, 0, x, result.height)), (0, 0))
        ImageDraw.Draw(result).line((x, 0, x, result.height), fill='#b8ead5', width=3)
        return result

    def write_posters():
        master = image('studio-master-nc-wide.png')
        broken = image('studio-broken-nc-wide.png')
        clay = image('studio-clay-open-wide.png')
        safe = image('studio-safe-wide.png')
        gaussian = image('studio-gaussian-wide.png')
        counter = Image.new('RGB', (1536, 864), '#10191d')
        counter.paste(broken.resize((768, 432), RESAMPLE), (0, 216))
        counter.paste(safe.resize((768, 432), RESAMPLE), (768, 216))
        posters = {
            'overview': master, 'v1-persistence': broken,
            'v1-perception': image('studio-perception-wide.png'),
            'v1-reconciliation': split(image('studio-ghost-wide.png'), broken),
            'v2-executable': split(clay, master),
            'v2-physics': image('studio-clay-closed-wide.png'),
            'v2-neural-render': split(clay, master, 0.3),
            'v3-world-engine': split(gaussian, safe, 0.35),
            'v3-counterfactual': counter, 'v3-assets': gaussian,
        }
        for name, value in posters.items():
            value.save(public / 'media/posters' / f'{name}.webp', quality=90, method=6)
        for name, value in [('comparison-preview', clay), ('comparison-appearance', master)]:
            value.save(public / 'media' / f'{name}.webp', quality=92, method=6)
        Image.open(args.overlays / 'cover.png').convert('RGB').save(public / 'media/og.webp', quality=93, method=6)

    def write_captions():
        def stamp(seconds):
            millis = round(seconds * 1000)
            return f'{millis//3600000:02d}:{millis//60000%60:02d}:{millis//1000%60:02d}.{millis%1000:03d}'
        for demo in DATA['demos']:
            cues = CAPTIONS[demo['id']]
            for lang, index in [('en', 2), ('zh', 3)]:
                blocks = [f'{number}\n{stamp(cue[0])} --> {stamp(cue[1])}\n{cue[index]}\n' for number, cue in enumerate(cues, 1)]
                (public / demo['captions'][lang]).write_text('WEBVTT\n\n' + '\n'.join(blocks), encoding='utf-8')

    def write_application_posters():
        for identifier, reference in [
            ('app-games', 'app-game-final-wide.png'),
            ('app-vr', 'app-vr-final-wide.png'),
            ('applications-reel', 'app-game-final-wide.png'),
        ]:
            relative = next(d['poster'] for d in DATA['demos'] if d['id'] == identifier)
            image(reference).save(public / relative, quality=92, method=6)
        Image.open(args.overlays / 'cover.png').convert('RGB').save(public / 'media/og.webp', quality=93, method=6)

    def application_films():
        for identifier, shot in [('app-games', 'app-game-shot-static'),
                                 ('app-vr', 'app-vr-shot')]:
            combine(identifier, [(native(shot), 0, 12, 12)])
        # Keep the complete actions, original speed and source labels in the reel.
        filters = ('[0:v]setpts=PTS-STARTPTS[v0];[1:v]setpts=PTS-STARTPTS[v1];'
                   '[0:a]asetpts=PTS-STARTPTS,afade=t=out:st=11.7:d=0.3[a0];'
                   '[1:a]asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.3[a1];'
                   '[v0][a0][v1][a1]concat=n=2:v=1:a=1[video][audio]')
        run(['-i', destination('app-games'), '-i', destination('app-vr'),
             '-filter_complex', filters, '-map', '[video]', '-map', '[audio]']
            + encoding(24, destination('applications-reel')))

    def frame_at(file, at):
        with av.open(file) as container:
            last = None
            for frame in container.decode(video=0):
                last = frame
                if float(frame.time or 0) >= at:
                    return frame.to_image().convert('RGB')
            return last.to_image().convert('RGB')

    def revisit():
        # Editorial camera animation of the actual final break frame. This avoids
        # introducing unsupported scene geometry and is disclosed in provenance.
        final = frame_at(native('v1-a-nc'), 7.958).resize((1536, 864), RESAMPLE)
        temp = work / 'revisit-silent.mp4'
        command = [ffmpeg, '-hide_banner', '-loglevel', 'error', '-y', '-f', 'rawvideo',
                   '-pix_fmt', 'rgb24', '-s', '1280x720', '-r', '24', '-i', 'pipe:0',
                   '-an', '-c:v', 'libx264', '-crf', '20', '-preset', 'medium',
                   '-pix_fmt', 'yuv420p', '-threads', '2', str(temp)]
        with (work / 'export.log').open('ab') as log:
            process = subprocess.Popen(command, stdin=subprocess.PIPE, stderr=log)
            for n in range(8 * 24):
                t = n / 24
                phase = min(1, max(0, (t - 0.25) / 2.75)) if t <= 4 else min(1, max(0, (7.4 - t) / 2.8))
                smooth = phase * phase * (3 - 2 * phase)
                left, top = 1056 * smooth, 176 * smooth
                width, height = 1536 - 1056 * smooth, 864 - 594 * smooth
                view = final.crop((left, top, left + width, top + height)).resize((1280, 720), RESAMPLE)
                process.stdin.write(view.tobytes())
            process.stdin.close()
            if process.wait() != 0:
                raise RuntimeError('Camera-animation encoding failed; inspect private export.log.')
        ambient = work / 'ambient.wav'
        run(['-i', native('v1-reconciliation'), '-vn', '-t', '6', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', ambient])
        with_audio = work / 'revisit.mp4'
        run(['-i', temp, '-stream_loop', '-1', '-i', ambient, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '128k', '-t', '8', with_audio])
        return with_audio, ambient

    def main_sound(video, ambient):
        # A single impact interval, then uninterrupted ambience. Do not copy a
        # crash into the revisit or into later shots of the overview montage.
        mixed = work / 'persistence-audio.mp4'
        filters = '[1:a]volume=0.38,atrim=duration=16,asetpts=PTS-STARTPTS[bed];[2:a]atrim=start=3.75:end=6,asetpts=PTS-STARTPTS,afade=t=in:d=0.04,afade=t=out:st=1.9:d=0.35,adelay=3750|3750[event];[bed][event]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.94[a]'
        run(['-i', video, '-stream_loop', '-1', '-i', ambient, '-i', native('v1-a-nc'), '-filter_complex', filters,
             '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '128k', '-ar', '48000', '-t', '16', '-movflags', '+faststart', mixed])
        mixed.replace(video)

    def counterfactual(ambient):
        output = destination('v3-counterfactual')
        filters = '[0:v]trim=duration=8,setpts=(PTS-STARTPTS)*0.75,fps=24,scale=640:360,setsar=1[left];[1:v]trim=duration=8,setpts=(PTS-STARTPTS)*0.75,fps=24,scale=640:360,setsar=1[right];[left][right]hstack=inputs=2,pad=1280:720:0:180:color=0x10191d[comparison];[comparison][2:v]overlay=0:0:format=auto,format=yuv420p[v];[3:a]volume=0.4,atrim=duration=6,asetpts=PTS-STARTPTS[a]'
        run(['-i', native('v1-a-nc'), '-i', native('v3-a'), '-i', args.overlays / 'v3-counterfactual.png',
             '-i', ambient, '-filter_complex', filters, '-map', '[v]', '-map', '[a]'] + encoding(6, output))
        return output

    def assets(ambient):
        output = destination('v3-assets')
        filters = '[0:v]trim=duration=8,setpts=(PTS-STARTPTS)*0.75,fps=24,scale=1280:720,crop=400:205:350:300[local];[1:v]scale=1280:720,setsar=1[world];[world][local]overlay=350:300:shortest=1[updated];[updated][2:v]overlay=0:0:format=auto,format=yuv420p[v];[3:a]volume=0.4,atrim=duration=6,asetpts=PTS-STARTPTS[a]'
        run(['-i', native('v3-a'), '-loop', '1', '-framerate', '24', '-i', source / 'images/studio-gaussian-wide.png',
             '-i', args.overlays / 'v3-assets.png', '-i', ambient, '-filter_complex', filters,
             '-map', '[v]', '-map', '[a]'] + encoding(6, output))
        return output

    def manifest():
        if not args.review:
            raise ValueError('Provide the review file before publishing the media manifest.')
        approvals = json.loads(args.review.read_text())
        def asset(relative):
            file = public / relative
            result = dict(path=relative, sha256=hashlib.sha256(file.read_bytes()).hexdigest(), bytes=file.stat().st_size)
            if file.suffix == '.mp4':
                with av.open(file) as container:
                    stream = container.streams.video[0]
                    result.update(width=stream.width, height=stream.height, fps=float(stream.average_rate),
                                  duration=round(container.duration / av.time_base, 3), codec=stream.codec_context.name,
                                  audioStreams=len(container.streams.audio))
            return result
        methods = {
            'overview': 'Montage assembled from the selected scenario films.',
            'v1-persistence': 'Generated cup-break footage followed by a camera excursion over its final frame, with one impact sound and continuous ambience.',
            'v2-physics': 'Generated door motion with an animated controller diagram.',
            'v3-counterfactual': 'Two generated action outcomes retimed to a shared comparison, followed by an edited selection.',
            'v3-world-engine': 'An edited comparison, selected action and generated continuation of the scene.',
            'v3-assets': 'A Gaussian-inspired generated still composited with a local action region.',
            'app-games': 'A scripted first-person CGI sequence from a fixed camera: a mechanical hand operates a spring-return lever and a door opens.',
            'app-vr': 'Generated monocular camera travel through a spatial garden, showing viewpoint changes and parallax.',
            'applications-reel': 'The complete 12-second game and spatial-exploration films joined at original speed, with a 0.3-second audio fade on either side of the cut and corresponding subtitles.',
            'live-room': 'Generated shop arrival, bell response, map unfolding and a first/last-frame-conditioned look away and back. The compass and chart remain on the counter; input controls are authored and dialogue comes from the bell source take.',
            'create-explore': 'An animated coarse layout connects the shop, streets, docks and lighthouse with a water route. Generated boarding and departure footage is combined with staged editor input, a mooring condition and harbor ambience.',
            'live-companions': 'Generated goal, interruption and revised-plan dialogue uses the harbor guide and lighthouse destination. Walking, a rope handoff and boat preparation are edited together with animated task cards.',
        }
        scenes = {
            'app-games': 'Fictional cliff observatory; one mechanical hand, one lever and one circular stone door',
            'app-vr': 'Fictional orbital garden; continuous monocular camera path, no characters',
            'applications-reel': 'Fictional cliff observatory followed by an orbital garden',
        }
        items = []
        for demo in DATA['demos']:
            if approvals.get(demo['id'], {}).get('reviewed') is not True:
                raise ValueError(f"Review is incomplete for {demo['id']}")
            items.append(dict(id=demo['id'], kind='concept', reviewed=True, modelResult=False,
                provider='Polaris', imageModel='gpt-image-2', videoModel='Seedance 2.0 fast',
                method=methods.get(demo['id'], 'Generated imagery with interface animation, edited audio and bilingual subtitles.'),
                scene=scenes.get(demo['id'], 'Animal-free courtyard studio; separate demonstration branches'),
                reviewScope='Visual continuity, action/result order, object identity, dialogue timing, bilingual subtitles, video/audio decoding and encoding profile.',
                assets=[asset(relative) for relative in [demo['poster'], demo['video'], demo['captions']['en'], demo['captions']['zh']]]))
        supporting = DATA['brand']['assets'] + ['media/og.webp', 'media/comparison-preview.webp', 'media/comparison-appearance.webp'] + [
            f"diagrams/architecture-{stage['id']}-{lang}.svg" for stage in DATA['stages'] for lang in DATA['languages']]
        value = dict(schemaVersion=1, revision=DATA['revision'], designRevision=DATA['designRevision'], conceptOnly=True,
                     architectureKind='mechanism schematic', privateReceiptsRetained=True,
                     items=items, supportingAssets=[asset(file) for file in supporting])
        (public / 'media/manifest.json').write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n')
        print('Published selected-asset hashes and production metadata.', flush=True)

    if args.manifest_only:
        manifest()
        return
    if args.applications_only:
        write_application_posters()
        write_captions()
        if not args.posters_only:
            application_films()
        if args.review:
            manifest()
        print('Application assets exported. Review before publishing the manifest.', flush=True)
        return
    write_posters()
    write_application_posters()
    write_captions()
    if args.posters_only:
        print('Exported scenario/application posters, social cover, comparison images and bilingual VTTs.', flush=True)
        return

    camera, ambient = revisit()
    persistence = combine('v1-persistence', [(native('v1-a-nc'), 0, 8, 8), (camera, 0, 8, 8)])
    main_sound(persistence, ambient)
    combine('v1-perception', [(native('v1-perception'), 0, 6, 6)])
    combine('v1-reconciliation', [(native('v1-reconciliation'), 0, 6, 6)])
    combine('v2-executable', [(native('v2-a'), 0, 8, 8), (native('v2-b'), 0, 8, 8)])
    combine('v2-physics', [(native('v2-a'), 0, 8, 6)])
    combine('v2-neural-render', [(native('v2-b'), 0, 8, 6)])
    comparison = counterfactual(ambient)
    combine('v3-world-engine', [(comparison, 0, 6, 6), (native('v3-a'), 6, 2, 2), (native('v3-b'), 0, 8, 8)])
    local_assets = assets(ambient)
    combine('overview', [(persistence, 3, 4, 4), (persistence, 12, 4, 4),
                         (destination('v2-executable'), 1, 4, 4), (destination('v2-executable'), 12, 4, 4),
                         (comparison, 1, 4, 4), (local_assets, 2, 4, 4)])
    frame_at(comparison, 5.8).resize((1536, 864), RESAMPLE).save(public / 'media/posters/v3-counterfactual.webp', quality=92, method=6)
    frame_at(local_assets, 4.7).resize((1536, 864), RESAMPLE).save(public / 'media/posters/v3-assets.webp', quality=92, method=6)
    application_films()
    if args.review:
        manifest()
    print('Export complete. Review the films before writing the publication manifest.', flush=True)


if __name__ == '__main__':
    main()
