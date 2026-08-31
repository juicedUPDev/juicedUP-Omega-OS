export const systemAnalysisWorkflowText = `
# 1. System Analysis & Workflow Deconstruction

The workflow described in the transcript establishes a semi-automated content production pipeline for long-form, multi-speaker conversational videos (specifically targeting language-learning and educational podcast niches).

\`\`\`
┌─────────────────┐     ┌──────────────────────┐     ┌──────────────────────┐     ┌─────────────────┐
│   LLM Engine    │ ──> │ Visual Agent (Flow)  │ ──> │ Audio Synthesizer    │ ──> │ Post-Production │
│ (Script & Scene │     │ (Batch Generation &  │     │ (Multi-Speaker Voice │     │ (CapCut/FFmpeg  │
│  Prompt Design) │     │  Reference Anchors)  │     │  & Narration)        │     │  Sync & Subs)   │
└─────────────────┘     └──────────────────────┘     └──────────────────────┘     └─────────────────┘
\`\`\`

## Key Strengths
* **Batch Visual Processing**: Leverages agentic prompt ingestion to generate dozens of scene visuals in a single batch, eliminating individual scene prompting.
* **Reference Anchoring**: Uses uploaded character images as style and identity references in the visual agent's system instructions to maintain character continuity across scenes.
* **Agentic File Organization**: Uses conversational commands within the tool to re-index and number output files sequentially before batch downloading.
* **Structured Narrative Format**: The three-part structure (Narrator Intro -> Multi-Speaker Dialogue -> Narrator Outro) creates a predictable, highly retainable format suited for language learning.

## Vulnerabilities & Operational Bottlenecks
* **Manual "Glue" Overhead**: Moving data manually across ChatGPT, Google Flow, ElevenLabs, and CapCut introduces human latency and context-switching bottlenecks.
* **Prompt Drift**: Without rigid schema enforcement, text LLMs frequently alter character clothing, lighting, or scene framing across 25+ consecutive prompts.
* **Audio-Visual Alignment Drag**: Manually trimming and matching image clips to spoken audio segments in a video editor becomes labor-intensive for videos longer than 5 minutes.
* **Credit Economy**: Generating raw video clips in bulk is credit-intensive; using static images with dynamic post-production movement (pan/zoom) yields a significantly higher ROI.

# 2. Systematic Optimization Framework

To scale output from 1–2 videos per day to an automated pipeline, the following optimizations should be implemented:

| Bottleneck | Video Workflow (Transcript) | Optimized Production Pipeline |
|---|---|---|
| Prompt Delivery | Copy/pasting unformatted text blocks | Structured JSON schema with explicit character tokens and camera parameters |
| Character Continuity | Loose reference image uploads | Tri-part character definitions (Base DNA + Outfit Anchor + Negative Tokens) |
| File Indexing | Asking the agent to rename files post-generation | Hardcoding strict naming conventions (scene_01.png, scene_02.png) into generation metadata |
| Audio Generation | Separate project runs for narration and dialogue | Single-pass script parsing with automated speaker assignment |
| Timeline Assembly | Manual dragging, trimming, and syncing in CapCut | Programmatic video assembly via Python and FFmpeg with dynamic pan/zoom (Ken Burns effect) |

# 3. Multi-Niche Customization Blueprints

The core architecture adapts to multiple high-retention YouTube niches by adjusting the script schema, visual style tokens, and audio pacing:

**Blueprint A: Language Learning Podcasts (Base Workflow)**
* **Visual Style**: Clean flat vector, soft studio lighting, 16:9, muted pastel background, modern casual character design.
* **Audio Architecture**: Neutral narrator voice (intro/outro at 0.95x speed) + 2 distinct conversational voices (e.g., American English male/female at 0.9x speed with slight pauses between sentences).
* **Structural Pacing**: 30s Intro -> 15–20 dialogue exchanges (3–5 minutes) -> 45s Vocabulary Breakdown -> 30s Outro.

**Blueprint B: Historical / Mythological Documentaries**
* **Visual Style**: Dramatic cinematic oil painting, volumetric lighting, chiaroscuro, 16:9, historical accuracy tags (e.g., 18th century naval attire, weathered parchment tone).
* **Audio Architecture**: Single deep, resonant documentary voice with atmospheric background soundscapes.
* **Structural Pacing**: Hook / Cold Open -> Context Setting -> Chronological Act Structure (Acts I–III) -> Historical Significance Summary.

**Blueprint C: Tech / Business Case Studies & 2D Stickman**
* **Visual Style**: Minimalist black-and-white 2D stickman / vector whiteboard aesthetic, bold outlines, expressive icons, clean solid backgrounds.
* **Audio Architecture**: Energetic, fast-paced voiceover (1.05x speed) with punchy audio cues.
* **Structural Pacing**: Problem Statement -> Failed Solutions -> Core Breakthrough -> Key Takeaways.

# 4. Master Prompt Architecture

Use the following system prompts to enforce schema discipline and asset consistency across tools.

**Prompt 1: Master Script & Visual Scene Generator (LLM)**
\`\`\`text
You are an expert educational video producer. Generate a complete production package for a 5-minute English language podcast lesson on the topic: "[TOPIC]".

Format your output strictly as a valid JSON object matching this structure:
{
  "title": "Episode Title",
  "topic": "[TOPIC]",
  "characters": {
    "narrator": {"name": "Kurt", "role": "Host/Narrator", "voice_desc": "Warm, articulate male narrator"},
    "speaker_a": {"name": "Alex", "visual_dna": "30-year-old male, short brown hair, navy blue collared shirt, friendly expression", "voice_desc": "Casual American male"},
    "speaker_b": {"name": "Lucy", "visual_dna": "28-year-old female, shoulder-length blonde hair in ponytail, olive green sweater, expressive face", "voice_desc": "Clear American female"}
  },
  "narrator_intro": "Intro text explaining the vocabulary to be learned...",
  "scenes": [
    {
      "scene_index": 1,
      "speaker": "narrator",
      "dialogue": "Spoken text for narrator intro...",
      "visual_prompt": "Clean flat 2D illustration of a cozy modern coffee shop exterior, morning light, soft pastel colors, minimalist style, 16:9 aspect ratio --no text, photorealism",
      "characters_present": []
    },
    {
      "scene_index": 2,
      "speaker": "speaker_a",
      "dialogue": "Lucy, I'm glad we could meet here today.",
      "visual_prompt": "Clean flat 2D illustration of Alex (30yo male, short brown hair, navy blue shirt) sitting at a wooden cafe table, talking, cafe background, 16:9 aspect ratio --no text",
      "characters_present": ["Alex"]
    }
  ],
  "narrator_outro": "Outro text summarizing key terms and concluding the lesson..."
}
\`\`\`

**Prompt 2: Google Flow Agent System Instructions**
\`\`\`text
Role: High-Consistency Visual Scene Renderer.

Rules:
1. Render all generated prompts as 16:9 widescreen illustrations.
2. Art Style: Uniform 2D flat vector aesthetic, pastel color palette, soft ambient lighting, clean lines.
3. Character Consistency Rules:
   - When "Alex" is in the prompt, maintain the facial structure, short brown hair, and navy blue shirt from Reference Image A.
   - When "Lucy" is in the prompt, maintain the facial structure, blonde ponytail, and olive green sweater from Reference Image B.
4. Composition: Centered framing, cinematic mid-shots or over-the-shoulder perspectives, no text overlays or watermarks.
5. Export format: High-resolution PNG.
\`\`\`

# 5. Automated Pipeline Build (bulk_video_assembler.py)

This Python script automates the final assembly step. It takes the structured manifest.json, the directory of downloaded scene images, and the synthesized audio files, applies dynamic pan/zoom (Ken Burns effect) to static visuals, syncs each image to the corresponding audio duration, and renders a final MP4 video using FFmpeg.

\`\`\`python
#!/usr/bin/env python3
"""
Bulk Video Assembler
Combines generated scene visuals and synthesized audio files into a synchronized,
polished video with dynamic zoom transitions using FFmpeg.
"""

import json
import os
import subprocess
from pathlib import Path

def get_media_duration(file_path: str) -> float:
    """Calculates duration of an audio or video file in seconds using ffprobe."""
    cmd = [
        "ffprobe",
        "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1",
        file_path,
    ]
    result = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, check=True)
    return float(result.stdout.strip())

def render_scene_clip(
    image_path: str,
    audio_path: str,
    output_path: str,
    zoom_direction: str = "in",
    fps: int = 30,
) -> None:
    """
    Renders a single scene clip with dynamic pan/zoom synced exactly to audio length.
    """
    duration = get_media_duration(audio_path)
    total_frames = int(duration * fps)

    # Ken Burns filter expression
    if zoom_direction == "in":
        zoom_expr = f"zoom+0.0008:d={total_frames}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'"
    else:
        zoom_expr = f"if(eq(on,1),1.15,zoom-0.0008):d={total_frames}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'"

    vf_filter = (
        f"scale=1920:1080:force_original_aspect_ratio=increase,"
        f"crop=1920:1080,"
        f"zoompan=z='{zoom_expr}':s=1920x1080:fps={fps}:d={total_frames},"
        f"format=yuv420p"
    )

    cmd = [
        "ffmpeg",
        "-y",
        "-loop", "1",
        "-i", image_path,
        "-i", audio_path,
        "-vf", vf_filter,
        "-c:v", "libx264",
        "-tune", "stillimage",
        "-c:a", "aac",
        "-b:a", "192k",
        "-t", str(duration),
        "-pix_fmt", "yuv420p",
        "-shortest",
        output_path,
    ]
    subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True)

def concatenate_scenes(scene_clips: list[str], output_final_path: str) -> None:
    """Concatenates all rendered scene clips into a single video."""
    concat_list_file = "concat_manifest.txt"
    with open(concat_list_file, "w") as f:
        for clip in scene_clips:
            f.write(f"file '{os.path.abspath(clip)}'\\n")

    cmd = [
        "ffmpeg",
        "-y",
        "-f", "concat",
        "-safe", "0",
        "-i", concat_list_file,
        "-c", "copy",
        output_final_path,
    ]
    subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True)
    if os.path.exists(concat_list_file):
        os.remove(concat_list_file)

def run_pipeline(manifest_path: str, assets_dir: str, output_file: str) -> None:
    """Executes the full assembly pipeline."""
    with open(manifest_path, "r") as f:
        data = json.load(f)

    temp_dir = Path("./temp_renders")
    temp_dir.mkdir(exist_ok=True)

    rendered_clips = []
    scenes = data.get("scenes", [])

    print(f"[*] Processing {len(scenes)} scenes...")
    for idx, scene in enumerate(scenes):
        scene_id = scene.get("scene_index", idx + 1)
        img_name = f"scene_{scene_id:02d}.png"
        audio_name = f"audio_{scene_id:02d}.mp3"

        img_path = os.path.join(assets_dir, img_name)
        audio_path = os.path.join(assets_dir, audio_name)
        clip_output = str(temp_dir / f"clip_{scene_id:02d}.mp4")

        zoom_dir = "in" if scene_id % 2 != 0 else "out"

        if os.path.exists(img_path) and os.path.exists(audio_path):
            print(f"  -> Rendering Scene {scene_id} ({zoom_dir} zoom)...")
            render_scene_clip(img_path, audio_path, clip_output, zoom_direction=zoom_dir)
            rendered_clips.append(clip_output)
        else:
            print(f"  [!] Skipping Scene {scene_id}: Missing asset ({img_name} or {audio_name})")

    if rendered_clips:
        print(f"[*] Assembling final video: {output_file}")
        concatenate_scenes(rendered_clips, output_file)
        print("[✓] Video production complete.")
    else:
        print("[!] No clips rendered.")

if __name__ == "__main__":
    # Example execution entrypoint:
    # run_pipeline("manifest.json", "./project_assets", "final_lesson_01.mp4")
    pass
\`\`\`

# 6. Standard Operating Procedure (SOP) Checklist

* [ ] **Phase 1: Topic Selection & Scripting**
  * [ ] Select educational topic and 5 core target vocabulary terms.
  * [ ] Run Prompt 1 through LLM to generate the master manifest.json.
  * [ ] Verify character dialogue naturalness and length.
* [ ] **Phase 2: Visual Generation & Continuity**
  * [ ] Open visual agent project and load Character Reference Images A (Alex) and B (Lucy).
  * [ ] Paste the agent instructions from Prompt 2.
  * [ ] Ingest scene visual prompts in batch (20–30 scenes).
  * [ ] Rename all files sequentially (scene_01.png to scene_XX.png) and download zip.
* [ ] **Phase 3: Voiceover Synthesis**
  * [ ] Ingest dialogue text into ElevenLabs Studio / Multi-Speaker project.
  * [ ] Export narrator tracks and dialogue tracks corresponding to each scene index.
* [ ] **Phase 4: Assembly & Subtitling**
  * [ ] Place assets into project directory (\`manifest.json\`, \`scene_XX.png\`, \`audio_XX.mp3\`).
  * [ ] Execute \`bulk_video_assembler.py\` to compile synchronized video with Ken Burns motion.
  * [ ] (Optional) Import compiled master into CapCut or run Whisper CLI to auto-generate and burn in styled captions.
`;
