# NSCT Mobile Multimedia: Complete Preparation Guide (BS MG Domain Core)

A simple-language study guide for the HEC NSCT test, Section II (BS Multimedia & Gaming). It follows the HEC NSCT 2027 course outline for Mobile Multimedia.

## Course Map

| # | Topic |
|---|-------|
| 1 | Multimedia fundamentals |
| 2 | Text and digital images |
| 3 | Digital audio |
| 4 | Digital video and animation |
| 5 | File formats and compression principles |
| 6 | Compression standards: JPEG, MP3, MPEG and H.264 |
| 7 | Multimedia streaming and delivery over mobile networks |
| 8 | Mobile device capabilities and constraints |
| 9 | Mobile multimedia APIs |
| 10 | Authoring tools |
| 11 | Mobile application development with multimedia |
| 12 | Quality of service |
| 13 | Master formula and fact sheet |

---

# 1. Multimedia Fundamentals

## 1.1 Definitions
- **Multimedia:** the combination of text, images, audio, video and animation delivered by computer, usually with **interactivity**.
- **Linear** (no user control: a movie) vs **non-linear/interactive** (user navigates: games, websites). **Hypermedia** links multimedia elements.
- Media types: **discrete (static)** (text, images) vs **continuous (time-based)** (audio, video, animation).

## 1.2 Multimedia System Components
Capture devices (camera, microphone), storage, processing (CPU, GPU, DSP), communication networks, display and playback devices, software (authoring, players, codecs).

## 1.3 Analog to Digital
- **Sampling:** measuring the signal at regular intervals (sampling rate in Hz).
- **Quantisation:** rounding each sample to one of 2ⁿ levels (bit depth n).
- **Nyquist theorem:** sample at **at least twice the highest frequency** to reconstruct a signal without **aliasing**.
- More samples and more bits → better quality, larger files.

## 1.4 Applications
Mobile entertainment (streaming, games), education (e-learning), communication (video calls), advertising, AR/VR, healthcare (telemedicine), social media.

---

# 2. Text and Digital Images

## 2.1 Text
- **Character encoding:** ASCII (7-bit, 128 characters), extended ASCII, **Unicode** (UTF-8 variable 1–4 bytes, UTF-16) supporting all scripts including **Urdu** (right-to-left).
- **Fonts:** serif vs sans serif, monospace; bitmap vs **outline (vector) fonts** (TrueType, OpenType); kerning, leading, tracking.
- Mobile: dynamic type sizes, readability on small screens, web fonts.

## 2.2 Raster (Bitmap) Images
- A grid of **pixels**; each pixel stores colour with a **bit depth**: 1-bit (black and white), 8-bit (256 colours, palette or greyscale), **24-bit true colour** (8 bits each R, G, B: 16.7 million colours), 32-bit (adds alpha transparency).
- **Resolution:** pixel dimensions (1920 × 1080) and density (**PPI/DPI**). Mobile screens use high densities (Retina, ~300–500 PPI).
- **Uncompressed size = width × height × bit depth / 8 bytes.**
  - Example: 1920 × 1080 × 24 bits = 49,766,400 bits = **6,220,800 bytes ≈ 5.93 MB**.
- Scaling up raster images causes **pixelation**.

## 2.3 Vector Graphics
Shapes defined mathematically (lines, curves, Bézier paths); scale without quality loss; small files; ideal for logos, icons and UI. Formats: **SVG**, PDF, AI; Android **VectorDrawable**.

## 2.4 Colour Models
- **RGB** (additive; screens). **CMYK** (subtractive; printing). **HSV/HSL** (hue, saturation, value/lightness; intuitive editing). **YUV / YCbCr** (luminance + chrominance; used in video and JPEG because the eye is more sensitive to brightness than colour).
- **Gamma correction**, colour spaces (sRGB, Display P3), **HDR** (wider dynamic range).

## 2.5 Image Processing Basics
Cropping, resizing (nearest-neighbour, bilinear, bicubic interpolation), rotation, filters (blur, sharpen), histograms, brightness/contrast, dithering, anti-aliasing.

---

# 3. Digital Audio

## 3.1 Sound Properties
**Frequency** (pitch, Hz; human hearing ~20 Hz–20 kHz), **amplitude** (loudness, decibels), **timbre** (tone quality), wavelength, phase.

## 3.2 Digitisation
- **Sampling rate:** 8 kHz (telephone voice), 16 kHz (wideband voice), **44.1 kHz (CD)**, 48 kHz (video/DVD), 96 kHz (studio).
- **Bit depth:** 8-bit, **16-bit (CD)**, 24-bit (studio). Dynamic range ≈ 6 dB per bit (16-bit ≈ 96 dB).
- **Channels:** mono (1), stereo (2), surround (5.1, 7.1), spatial audio.
- **Uncompressed size = sampling rate × bit depth × channels × duration / 8 bytes.**
  - Example: CD audio for 1 minute = 44,100 × 16 × 2 × 60 / 8 = **10,584,000 bytes ≈ 10.1 MB**; bit rate = **1,411.2 kbps**.
- **PCM** (pulse code modulation) is the raw uncompressed representation (WAV, AIFF).

## 3.3 MIDI
**Musical Instrument Digital Interface:** stores **instructions** (note on/off, pitch, velocity, instrument) rather than sound; tiny files; playback depends on the synthesiser.

## 3.4 Audio Processing
Editing (cut, fade, normalise), equalisation, noise reduction, compression (dynamic range), reverb, mixing, speech recognition and synthesis (text-to-speech).

---

# 4. Digital Video and Animation

## 4.1 Video Fundamentals
- **Frame rate:** 24 fps (film), 25 fps (PAL), 30/29.97 fps (NTSC), 60 fps (smooth/gaming), 120+ (slow motion).
- **Resolution:** SD 720 × 480/576, **HD 1280 × 720**, **Full HD 1920 × 1080**, **4K UHD 3840 × 2160**, 8K.
- **Aspect ratio:** 4:3, **16:9** (widescreen), 9:16 (vertical mobile video for Stories/Reels/TikTok), 21:9.
- **Interlaced** (i: alternate fields) vs **progressive** (p: full frames) scanning.
- **Chroma subsampling** (YCbCr): **4:4:4** (full colour), **4:2:2**, **4:2:0** (colour at quarter resolution; most consumer video), exploiting the eye's lower colour sensitivity.
- **Uncompressed bit rate = width × height × bits per pixel × fps.**
  - Example: 1920 × 1080 × 24 × 30 ≈ **1.49 Gbps**; H.264 delivers Full HD at ~5–8 Mbps, a compression ratio of ~200:1.

## 4.2 Analogue Standards
NTSC (Americas, Japan), PAL (Europe, Pakistan), SECAM; now replaced by digital broadcasting (DVB).

## 4.3 Animation
- **Persistence of vision** makes a sequence of still images appear to move (~12+ fps).
- Techniques: **cel (frame-by-frame)**, **keyframe animation with tweening** (in-betweens interpolated), **sprite** animation (2-D games), **morphing**, **skeletal/rigged** animation, **motion capture**, **procedural** and **particle** animation, **3-D** animation (modelling, texturing, rigging, rendering).
- Easing functions (ease-in, ease-out) make motion natural.
- Mobile formats: GIF, animated WebP, **Lottie** (JSON vector animations), CSS/SVG animation, video clips.

---

# 5. File Formats and Compression Principles

## 5.1 Why Compress
Raw media is huge, while mobile storage, bandwidth and battery are limited.

## 5.2 Lossless vs Lossy
| Lossless | Lossy |
|----------|-------|
| original reconstructed exactly | some information permanently discarded |
| lower ratio (2:1 to 3:1 typical) | high ratio (10:1 to 200:1) |
| text, code, medical images, archives | photos, audio, video |
| ZIP, PNG, FLAC, GIF (LZW) | JPEG, MP3, AAC, H.264 |

## 5.3 Lossless Techniques
- **Run-length encoding (RLE):** AAAAABBB → 5A3B. Good for long runs (simple graphics, fax).
- **Huffman coding:** variable-length prefix codes; frequent symbols get shorter codes.
- **Arithmetic coding**, **LZ77/LZ78/LZW** dictionary methods (ZIP, GIF, PNG's DEFLATE = LZ77 + Huffman).
- **Entropy** sets the lower bound on average bits per symbol.

**Huffman example:** symbols A (50%), B (25%), C (12.5%), D (12.5%) → codes A = 0, B = 10, C = 110, D = 111. Average length = 0.5×1 + 0.25×2 + 0.125×3 + 0.125×3 = **1.75 bits** (vs 2 bits fixed).

## 5.4 Lossy Techniques
- **Transform coding:** **DCT** (discrete cosine transform) or wavelets concentrate energy in few coefficients; **quantisation** discards fine detail (the lossy step).
- **Perceptual coding:** remove what humans cannot perceive (psychoacoustic masking in audio; high-frequency detail and colour in images).
- **Temporal (inter-frame) compression** in video: encode differences between frames with **motion compensation**.
- **Compression ratio** = original size / compressed size.

## 5.5 Common Formats
| Media | Formats |
|-------|---------|
| Image | **JPEG** (photos, lossy), **PNG** (lossless, transparency), **GIF** (256 colours, animation), **WebP** and **AVIF** (modern, lossy/lossless, small), **HEIF/HEIC** (iPhone photos), SVG (vector), BMP, TIFF, RAW |
| Audio | WAV/AIFF (PCM), **MP3**, **AAC** (better than MP3 at same bit rate; default on iOS/YouTube), **Opus** (low-latency, VoIP and WebRTC), Ogg Vorbis, **FLAC**/ALAC (lossless), AMR (mobile voice) |
| Video containers | **MP4** (MPEG-4 Part 14), MOV, MKV, WebM, AVI, 3GP (old mobile), MPEG-TS |
| Video codecs | **H.264/AVC**, **H.265/HEVC**, VP8/**VP9**, **AV1**, H.266/VVC, MPEG-2 |

A **container** wraps encoded audio, video, subtitles and metadata; a **codec** (coder-decoder) compresses and decompresses the streams.

---

# 6. Compression Standards: JPEG, MP3, MPEG and H.264

## 6.1 JPEG (Joint Photographic Experts Group)
Steps of baseline JPEG:
1. Convert **RGB → YCbCr**; **chroma subsampling** (4:2:0).
2. Split into **8 × 8 blocks**.
3. Apply the **DCT** to each block (frequency coefficients; top-left DC coefficient = average).
4. **Quantise** using a quantisation table (the **lossy** step; **quality factor** controls it).
5. **Zig-zag scan** to group low-frequency coefficients and long runs of zeros.
6. **Entropy coding:** DPCM for DC coefficients, **run-length** + **Huffman** for AC coefficients.
- Artefacts at high compression: **blocking**, ringing. Best for photographs, poor for text and line art. Progressive JPEG loads in passes. JPEG 2000 uses wavelets.

## 6.2 MP3 (MPEG-1 Audio Layer III)
- **Perceptual audio coding** using a **psychoacoustic model**:
  - **Frequency (simultaneous) masking:** a loud tone hides quieter nearby frequencies.
  - **Temporal masking:** a loud sound hides quieter sounds just before or after.
  - **Absolute threshold of hearing:** inaudible sounds are dropped.
- Filter bank + **MDCT** splits audio into subbands; bits are allocated where they are audible; Huffman coding.
- Bit rates 32–320 kbps (128 kbps ≈ 11:1 vs CD); **CBR** (constant) vs **VBR** (variable bit rate).
- **AAC** is its successor (better quality at same bit rate; HE-AAC for low bit rates).

## 6.3 MPEG Video
- **MPEG-1** (VCD, 1.5 Mbps), **MPEG-2** (DVD, digital TV), **MPEG-4** (Part 2 and Part 10 = H.264), MPEG-DASH (streaming).
- **Frame types:**
  - **I-frame (intra):** compressed alone like JPEG; random access point.
  - **P-frame (predicted):** predicted from previous I/P frames using motion vectors.
  - **B-frame (bidirectional):** predicted from past and future frames; smallest.
- **GOP (group of pictures):** e.g. I B B P B B P B B I…; longer GOPs compress better but recover slower from errors and seek less precisely.
- **Motion estimation and compensation:** for each **macroblock** (16 × 16), find the best match in a reference frame; send the **motion vector** + residual (difference) coded with DCT.

## 6.4 H.264 / AVC and Successors
- **H.264 (MPEG-4 Part 10 AVC, 2003):** roughly **twice** the efficiency of MPEG-2; variable block sizes (16×16 down to 4×4), multiple reference frames, quarter-pixel motion vectors, integer DCT-like transform, **in-loop deblocking filter**, intra prediction, **CABAC/CAVLC** entropy coding. **Profiles** (Baseline for mobile/video calls, Main, High) and **levels**.
- **H.265/HEVC (2013):** ~50% smaller than H.264 at equal quality; **coding tree units** up to 64 × 64; used for 4K, iPhone video.
- **VP9** (Google, royalty-free; YouTube), **AV1** (Alliance for Open Media, royalty-free, ~30% better than HEVC; Netflix, YouTube), **H.266/VVC** (2020).
- Hardware decoders in mobile SoCs make decoding energy-efficient.

---

# 7. Multimedia Streaming and Delivery over Mobile Networks

## 7.1 Delivery Methods
- **Download** (complete file before playing), **progressive download** (play while downloading over HTTP), **streaming** (play as data arrives; no complete local copy).
- **On-demand (VoD)** vs **live** streaming.

## 7.2 Streaming Protocols
| Protocol | Notes |
|----------|-------|
| **RTP/RTCP** over UDP | real-time media transport with sequence numbers, timestamps; RTCP reports quality |
| **RTSP** | control (play, pause) for RTP streams; IP cameras |
| **RTMP** | Adobe Flash-era protocol; still used for ingest to platforms |
| **HLS** (HTTP Live Streaming, Apple) | segments (.ts or fMP4) listed in **.m3u8** playlists; universal on iOS |
| **MPEG-DASH** | international standard; **MPD** manifest; codec-agnostic |
| **WebRTC** | peer-to-peer, sub-second latency for video calls (SRTP, Opus, VP8/H.264) |
| SRT, LL-HLS, CMAF | low-latency live streaming |

## 7.3 Adaptive Bitrate Streaming (ABR)
The video is encoded at several bit rates/resolutions (a **bitrate ladder**: 240p, 360p, 480p, 720p, 1080p) and split into short **segments** (2–10 s). The player measures bandwidth and buffer level and switches quality segment by segment to avoid **rebuffering**. Used by YouTube, Netflix, all major apps.

## 7.4 Mobile Networks
| Generation | Peak data rates (typical) | Multimedia impact |
|-----------|---------------------------|-------------------|
| 2G (GSM, GPRS/EDGE) | ~100–384 kbps | MMS, ringtones |
| 3G (UMTS, HSPA) | ~2–42 Mbps | video calls, basic streaming |
| **4G LTE** | ~100 Mbps–1 Gbps | HD streaming, mobile video boom |
| **5G** | up to ~10–20 Gbps; ~1 ms latency | 4K/8K, cloud gaming, AR/VR, IoT |
Wi-Fi (802.11ac/ax) offloads much traffic.

## 7.5 Challenges and Solutions
Variable bandwidth and latency, **packet loss**, handovers between cells, **jitter**, limited data plans, battery use.
- Solutions: ABR, buffering, **CDNs** (content delivery networks with edge caches), **forward error correction**, error concealment, efficient codecs, transcoding to mobile formats, multicast (eMBMS), offline downloads, edge computing (MEC).

---

# 8. Mobile Device Capabilities and Constraints

## 8.1 Capabilities
High-resolution touchscreens (OLED/LCD, HDR), multiple cameras (wide, ultra-wide, telephoto; computational photography, 4K/8K recording), microphones and speakers (stereo, spatial audio), **sensors** (accelerometer, gyroscope, magnetometer, GPS, proximity, ambient light, LiDAR), powerful **SoCs** (CPU + **GPU** + **NPU** for AI + **hardware codecs** + ISP), 5G/Wi-Fi/Bluetooth/NFC, haptics, AR frameworks.

## 8.2 Constraints
- **Battery and power:** video decoding, screen and radio consume energy; use hardware decoding and efficient code.
- **Screen size and input:** small screens; touch targets ≥ 44–48 points/dp; thumb reach; portrait vs landscape.
- **Processing, memory and storage:** limited RAM; large media must be loaded efficiently (downsampled bitmaps); thermal throttling.
- **Network variability**, data costs, offline use.
- **Device fragmentation:** many screen sizes, densities (Android **dp** and density buckets mdpi, hdpi, xhdpi, xxhdpi), OS versions and codec support.
- **Interruptions:** calls, notifications, app lifecycle (backgrounding).
- **Context of use:** mobility, noisy or bright environments, accessibility needs.

## 8.3 Design Implications
Responsive and adaptive layouts, multiple asset resolutions (@1x/@2x/@3x on iOS), vector graphics, lazy loading, caching, compressing media for mobile, offering quality settings, dark mode, accessibility (captions, alt text, dynamic text sizes).

---

# 9. Mobile Multimedia APIs

## 9.1 Android
| API | Use |
|-----|-----|
| **MediaPlayer** | simple audio/video playback |
| **ExoPlayer / Media3** | advanced playback: HLS, DASH, ABR, DRM; recommended |
| **MediaRecorder** | record audio/video |
| **CameraX** (Jetpack) / Camera2 | camera preview, capture, analysis |
| **MediaCodec**, MediaExtractor, MediaMuxer | low-level hardware encode/decode |
| **SoundPool**, AudioTrack, AAudio/Oboe | short sounds, low-latency audio |
| **MediaSession** | media controls, notifications, Bluetooth buttons |
| OpenGL ES / **Vulkan** | graphics |
| ARCore | augmented reality |

## 9.2 iOS
| API | Use |
|-----|-----|
| **AVFoundation** (AVPlayer, AVAudioPlayer, AVCaptureSession, AVAssetWriter) | playback, capture, editing |
| **AVKit** (AVPlayerViewController) | standard player UI, Picture in Picture |
| Core Audio, AudioToolbox | low-level audio |
| Core Image, **Metal** | image processing, GPU graphics |
| PhotoKit | photo library |
| Vision, Core ML | image analysis, ML |
| ARKit, RealityKit | AR |

## 9.3 Cross-platform and Web
- **HTML5** `<video>` and `<audio>`, **Web Audio API**, **Media Source Extensions** (custom streaming), **WebRTC** (getUserMedia for camera/microphone), Canvas and **WebGL**.
- Flutter (video_player, camera plugins), React Native (react-native-video), Unity (games and AR).

## 9.4 Permissions and Privacy
Camera, microphone and storage access require runtime permissions (Android `CAMERA`, `RECORD_AUDIO`; iOS Info.plist usage descriptions), scoped storage, user consent for recording.

---

# 10. Authoring Tools

## 10.1 Authoring Paradigms
- **Card/page-based** (HyperCard, Toolbook, presentation software), **icon/flow-based** (Authorware), **timeline-based** (Adobe Flash/Animate, Director), **scripting/programming-based** (JavaScript, Unity C#).
- Authoring systems help assemble media, define interactivity and navigation, and publish to target platforms.

## 10.2 Tools by Media Type
| Media | Tools |
|-------|-------|
| Images/graphics | Adobe Photoshop, Illustrator, GIMP, Inkscape, Figma, Canva |
| Audio | Audacity, Adobe Audition, FL Studio, GarageBand, Logic Pro |
| Video | Adobe Premiere Pro, Final Cut Pro, DaVinci Resolve, CapCut, Kinemaster |
| Animation | Adobe Animate, After Effects (+ Lottie export), Blender (3-D), Spine (2-D skeletal) |
| Interactive / apps | Unity, Unreal Engine, Adobe XD/Figma prototypes, Articulate Storyline (e-learning), H5P |
| Encoding | FFmpeg, HandBrake |

## 10.3 Multimedia Project Stages
Planning and costing → design (storyboards, flowcharts, navigation maps, scripts) → content production (capture, create, edit media) → authoring and integration → testing (alpha, beta, device testing) → delivery and distribution (app stores, web) → maintenance.

## 10.4 Team Roles
Project manager, instructional designer, interface/UX designer, graphic artist, audio and video specialists, animators, programmers/authors, writers, testers.

---

# 11. Mobile Application Development with Multimedia

## 11.1 Platforms and Approaches
- **Native:** Android (Kotlin/Java, Android Studio) and iOS (Swift/SwiftUI, Xcode): best performance and full API access.
- **Cross-platform:** **Flutter** (Dart), **React Native** (JavaScript), Kotlin Multiplatform, .NET MAUI.
- **Web/PWA:** HTML5 apps installable from the browser.
- **Game engines:** Unity, Unreal for rich interactive media.

## 11.2 Typical Multimedia Features
Photo/video capture and editing, filters, music players with background playback and lock-screen controls, video streaming (ExoPlayer/AVPlayer with HLS), live streaming, video calls (WebRTC), AR effects, podcasts, audio recording, galleries with thumbnails.

## 11.3 Example: Android Playback with ExoPlayer (Media3)
```kotlin
val player = ExoPlayer.Builder(context).build()
playerView.player = player
player.setMediaItem(MediaItem.fromUri("https://example.com/video/master.m3u8"))
player.prepare()
player.play()
// release in onStop()/onDestroy(): player.release()
```

## 11.4 Example: iOS Playback with AVPlayer
```swift
let player = AVPlayer(url: URL(string: "https://example.com/video/master.m3u8")!)
let controller = AVPlayerViewController()
controller.player = player
present(controller, animated: true) { player.play() }
```

## 11.5 Best Practices
- Handle the **activity/app lifecycle** (pause on background, release resources).
- Load images efficiently (Glide, Coil, Picasso on Android; caching; downsampling); use thumbnails.
- Run media work off the main/UI thread; use hardware acceleration.
- Respect **audio focus** (pause when another app plays), headphones unplugged events.
- Support captions/subtitles, accessibility, offline caching, DRM (Widevine on Android, FairPlay on iOS) for premium content.
- Test across devices, network conditions (throttling), and measure battery use.

---

# 12. Quality of Service

## 12.1 QoS Parameters
| Parameter | Meaning | Typical target |
|-----------|---------|----------------|
| **Bandwidth/throughput** | data rate available | HD video ~5 Mbps |
| **Latency (delay)** | time from sender to receiver | voice < 150 ms one-way (ITU-T G.114) |
| **Jitter** | variation in delay | < 30 ms for VoIP |
| **Packet loss** | percentage of lost packets | < 1% for voice/video |
| **Availability/reliability** | uptime | |

## 12.2 QoS Mechanisms
- **Network level:** **IntServ** (per-flow reservations with RSVP) and **DiffServ** (packets marked with DSCP classes: EF for voice, AF classes), traffic shaping and policing (**token bucket**, **leaky bucket**), priority queuing, weighted fair queuing, admission control.
- **Mobile networks:** LTE QoS Class Identifiers (QCI) and 5G QoS flows (5QI), **network slicing** in 5G.
- **Application level:** **jitter buffers**, adaptive bitrate, forward error correction (FEC), retransmission (ARQ), error concealment, congestion control, prioritising audio over video in calls.

## 12.3 Quality of Experience (QoE)
The user's perceived quality: startup delay, **rebuffering** frequency and duration, resolution and quality switches, audio-video sync (lip sync within ~±45 ms), call clarity.
- Measured by **MOS (mean opinion score, 1–5)**, objective metrics: **PSNR** (peak signal-to-noise ratio; higher is better, dB), **SSIM** (structural similarity, 0–1), **VMAF** (Netflix's perceptual metric, 0–100).
- PSNR = 10 log₁₀(MAX² / MSE).

---

# 13. Master Formula and Fact Sheet

| Concept | Formula / Fact |
|---------|----------------|
| Nyquist | sampling rate ≥ 2 × highest frequency |
| Image size | width × height × bit depth / 8 bytes |
| Audio size | rate × bits × channels × seconds / 8 |
| CD audio | 44.1 kHz, 16-bit, stereo = 1,411.2 kbps |
| Video bit rate | width × height × bpp × fps |
| Compression ratio | original / compressed |
| 24-bit colour | 16.7 million colours |
| YCbCr 4:2:0 | colour at quarter resolution |
| Lossless | RLE, Huffman, LZW, PNG, FLAC |
| Lossy | JPEG, MP3, AAC, H.264 |
| JPEG steps | YCbCr → 8×8 DCT → quantise → zig-zag → RLE + Huffman |
| MP3 | psychoacoustic masking |
| I / P / B frames | intra / forward predicted / bidirectional |
| H.264 vs H.265 | HEVC ~50% smaller |
| Royalty-free codecs | VP9, AV1 |
| HLS / DASH | .m3u8 / MPD manifests; segments |
| ABR | switch quality per segment by bandwidth |
| WebRTC | real-time peer-to-peer calls |
| Container vs codec | MP4 wraps H.264 + AAC |
| Voice latency | < 150 ms one-way |
| PSNR | 10 log₁₀(MAX²/MSE) |
| MOS | 1–5 subjective score |
| Android playback | ExoPlayer/Media3 |
| iOS playback | AVFoundation / AVPlayer |
