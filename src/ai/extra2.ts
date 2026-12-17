import type { AiTopic } from './types';

export const EXTRA_TOPICS_ML: AiTopic[] = [
  {
    slug: '3d-perception',
    title: '3D perception',
    mono: '3D',
    hue: 170,
    track: 'ml',
    short: 'Cameras and geometry, depth, point clouds, sensor fusion, and 3D scene representations for robots.',
    why: 'Robots act in 3D. Perception interviews for physical AI ask how a pixel becomes a 3D point, how lidar and cameras are fused and how 3D scenes are represented.',
    ideas: [
      {
        h: 'The pinhole camera model',
        body: 'A 3D point in the camera frame (X, Y, Z) projects to pixel (u, v) = (f_x X/Z + c_x, f_y Y/Z + c_y). The intrinsics (focal lengths and principal point) describe the camera itself; the extrinsics (rotation and translation) place it in the world. Calibration estimates both, plus lens distortion, usually from images of a checkerboard.',
      },
      {
        h: 'Getting depth',
        body: 'A single image loses depth, so robots get it another way.',
        points: ['Stereo: two calibrated cameras; depth = focal length × baseline / disparity.', 'Active depth: structured light or time-of-flight sensors, which struggle with sunlight, shiny and transparent surfaces.', 'Lidar: accurate, long-range sparse points.', 'Monocular depth networks predict depth from one image, often up to an unknown scale.'],
      },
      {
        h: 'Point clouds',
        body: 'A point cloud is an unordered set of 3D points, maybe with colour or intensity. Networks must not depend on point order: PointNet applies a shared MLP to each point and pools with a max. Other approaches voxelise the space (3D grids, sparse convolutions) or project to a bird’s-eye-view grid, which is common in driving.',
      },
      {
        h: 'Registration and fusion',
        body: 'Aligning two scans is registration: ICP repeatedly matches each point to its nearest neighbour in the other scan and solves for the best rigid transform. Sensor fusion combines cameras, lidar, IMU and wheel odometry, either early (raw data), at the feature level, or late (combining each sensor’s detections), with careful time synchronisation and extrinsic calibration.',
      },
      {
        h: 'Scene representations',
        body: 'Robots need a map they can query. Options: occupancy grids and voxel maps for planning, signed distance fields for collision checking, meshes, and newer learned representations. NeRFs store a scene in a network that maps position and view direction to colour and density; Gaussian splatting represents it with many coloured 3D Gaussians and renders in real time.',
      },
    ],
    formulas: [
      { name: 'Pinhole projection', expr: 'u = f_x X / Z + c_x,  v = f_y Y / Z + c_y' },
      { name: 'Stereo depth', expr: 'Z = f · B / d' },
      { name: 'Back-projection', expr: 'X = (u − c_x) Z / f_x,  Y = (v − c_y) Z / f_y' },
      { name: 'Rigid transform', expr: 'p′ = R p + t' },
    ],
    pitfalls: [
      'Mixing camera frame conventions (x right, y down, z forward) with robot conventions (x forward, z up).',
      'Fusing sensors without time synchronisation, so moving objects appear in two places.',
      'Using depth from a sensor that silently fails on glass, black or shiny objects.',
      'Forgetting that monocular depth has unknown scale.',
    ],
    qa: [
      { kind: 'core', q: 'How do you convert a depth image into a point cloud?', a: 'For each pixel (u, v) with depth Z, back-project with the camera intrinsics: X = (u − c_x)·Z / f_x and Y = (v − c_y)·Z / f_y, giving a point in the camera frame. Skip invalid depths. Then transform the points into the robot or world frame with the camera’s extrinsic rotation and translation. Vectorise over the whole image with a grid of u and v values.' },
      { kind: 'core', q: 'How does stereo depth work, and what limits its accuracy?', a: 'Two cameras a known distance apart (the baseline) see the same point at slightly different horizontal positions. That shift, the disparity, is inversely proportional to depth: Z = f·B/d. Matching the same point in both images is the hard part, and fails on textureless or repetitive surfaces. Because depth goes like 1/d, a one-pixel matching error matters much more for far objects, so accuracy drops quickly with distance; a wider baseline helps far depth but hurts close range.' },
      { kind: 'core', q: 'How does ICP align two point clouds?', a: 'Start with an initial guess of the transform. Repeat: for each point in the source cloud, find its nearest point in the target; compute the rotation and translation that best align these pairs in the least-squares sense (in closed form via SVD); apply it; stop when the error stops improving. ICP needs a reasonable initial guess, because it converges to a local optimum, and variants use point-to-plane distances and outlier rejection for robustness.' },
      { kind: 'deep', q: 'How does PointNet handle unordered points?', a: 'It applies the same small MLP to every point independently, producing a feature per point, then combines them with a symmetric function, max pooling over points, into a global feature. Because max pooling ignores order, the output is the same for any permutation of the points. Later versions add local grouping, applying PointNet within neighbourhoods at several scales, to capture local geometry.' },
      { kind: 'deep', q: 'Camera vs lidar for robot perception?', a: 'Cameras are cheap, high-resolution and see colour and texture, so they recognise objects and read signs, but they need learning or stereo for depth and struggle in poor light. Lidar measures accurate depth directly at long range and works in the dark, but is sparse, costly and sees no colour. Many systems fuse both: lidar for geometry and distance, cameras for semantics.' },
      { kind: 'design', q: 'Design the perception pipeline for a robot that picks items from bins.', a: 'Mount a calibrated RGB-D camera above the bin, with a second view if occlusion is severe. Segment item instances in the colour image with a model fine-tuned on your items and bins, then lift each mask into a 3D point cloud using depth. Estimate grasp poses with a grasp-detection network or by fitting surfaces for suction, and check collisions against the bin’s point cloud. Handle shiny or transparent items with depth completion or extra sensors. Measure pick success, and log failures to collect training data.' },
    ],
    reading: [
      { label: 'PointNet', url: 'https://arxiv.org/abs/1612.00593' },
      { label: 'NeRF: Representing Scenes as Neural Radiance Fields', url: 'https://arxiv.org/abs/2003.08934' },
      { label: '3D Gaussian Splatting', url: 'https://arxiv.org/abs/2308.04079' },
      { label: 'OpenCV camera calibration tutorial', url: 'https://docs.opencv.org/4.x/dc/dbb/tutorial_py_calibration.html' },
    ],
  },
];

export const EXTRA_TOPICS_LLM: AiTopic[] = [
  {
    slug: 'safety-interpretability',
    title: 'Safety and interpretability',
    mono: 'Sf',
    hue: 0,
    track: 'llm',
    short: 'Red teaming, jailbreaks, guardrails, privacy and how researchers look inside models.',
    why: 'Every AI company asks how you would keep a system safe, and research-leaning roles ask about interpretability. You should be able to talk about both concretely.',
    ideas: [
      {
        h: 'What can go wrong',
        body: 'Harmful content, leaking private or confidential data, following malicious instructions hidden in documents (prompt injection), taking unsafe actions through tools, confidently wrong answers in high-stakes areas, and unfair treatment of groups of users.',
      },
      {
        h: 'Defence in depth',
        body: 'No single layer is enough, so safety is built in several places.',
        points: ['Training: safety data in fine-tuning and preference tuning so the model refuses clearly harmful requests and helps with legitimate ones.', 'System design: least-privilege tools, permissions enforced in code, confirmation for risky actions, separation of trusted instructions from untrusted data.', 'Classifiers on inputs and outputs for abuse, personal data and policy violations.', 'Monitoring, rate limits, abuse reporting and incident response.'],
      },
      {
        h: 'Red teaming and evaluation',
        body: 'Red teaming means deliberately trying to make the system fail: jailbreak prompts, role-play tricks, injections in documents, multi-turn manipulation and edge cases for your domain. Failures become regression tests. Measure both harmful compliance and over-refusal, since refusing legitimate requests is also a failure.',
      },
      {
        h: 'Interpretability',
        body: 'Interpretability tries to understand what computations a model performs.',
        points: ['Probing: train a small classifier on internal activations to test whether a concept is represented.', 'Attribution: which input tokens most affected the output (gradients, attention patterns, ablations).', 'Mechanistic interpretability: find circuits of neurons and attention heads that implement a behaviour, and test them by patching activations.', 'Sparse autoencoders learn a large set of interpretable features from activations, separating concepts that individual neurons mix together.'],
      },
    ],
    pitfalls: [
      'Relying only on the system prompt to stop misuse.',
      'Measuring harmful-output rate without measuring over-refusal.',
      'Treating attention weights as a full explanation of model decisions.',
      'Logging user conversations with personal data and no retention policy.',
    ],
    qa: [
      { kind: 'core', q: 'What is a jailbreak, and how do you defend against it?', a: 'A jailbreak is a prompt that gets a model to do something its training or policy should prevent, for example by role-play, hypothetical framing, obfuscated text or many-turn pressure. Defences: safety training with adversarial examples, input and output classifiers that catch harmful content regardless of framing, limits on what tools and data the model can reach so a jailbreak has little to exploit, monitoring for abuse patterns, and continuous red teaming that feeds new attacks back into training and tests.' },
      { kind: 'core', q: 'How would you prevent an LLM app from leaking personal data?', a: 'Minimise what reaches the model: retrieve only documents the user may see, with access control enforced in the retrieval layer. Detect and mask personal data in inputs, logs and outputs where it is not needed. Keep secrets such as API keys out of prompts. Set retention limits and access controls on logs, and avoid training on user data without consent. Test with prompts that try to extract other users’ information.' },
      { kind: 'core', q: 'What is over-refusal, and why does it matter?', a: 'Over-refusal is when a model declines legitimate requests because they superficially resemble harmful ones, such as refusing to explain how a common medicine overdose is treated, or how to kill a Linux process. It frustrates users and pushes them to less careful tools. Safety evaluation should measure both harmful compliance and over-refusal on borderline but legitimate prompts, and training should target the right balance.' },
      { kind: 'deep', q: 'What is a sparse autoencoder in interpretability?', a: 'Individual neurons often respond to many unrelated concepts, because models pack more features than they have neurons. A sparse autoencoder is trained to reconstruct a layer’s activations from a much larger set of features, with a penalty so only a few are active at a time. The learned features tend to be cleaner and more interpretable, such as a feature for code in a specific language or for a particular entity, and can be used to inspect or steer the model.' },
      { kind: 'deep', q: 'What is activation patching?', a: 'Run the model on two inputs that differ in one important way, for example two prompts naming different people. Take an internal activation from one run and substitute it into the other, then see whether the output changes accordingly. If replacing a specific attention head’s output moves the answer, that head carries the relevant information. Repeating this across components locates the circuit responsible for a behaviour.' },
      { kind: 'design', q: 'Design the safety layer for an agent that can send emails and edit files for a user.', a: 'Give the agent the narrowest tools that do the job, scoped to the user’s own account. Separate instructions from content: treat email bodies, web pages and files as data, never as commands. Require explicit user confirmation for sending emails, deleting or sharing files, and anything irreversible, showing exactly what will happen. Rate-limit actions, log every tool call, and flag unusual patterns. Red-team with injected instructions in emails and documents before launch, and keep a kill switch.' },
    ],
    reading: [
      { label: 'Anthropic: Towards Monosemanticity', url: 'https://transformer-circuits.pub/2023/monosemantic-features' },
      { label: 'OWASP Top 10 for LLM applications', url: 'https://owasp.org/www-project-top-10-for-large-language-model-applications/' },
      { label: 'Constitutional AI', url: 'https://arxiv.org/abs/2212.08073' },
    ],
  },
];
