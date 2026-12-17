import type { AiTopic } from './types';

export const LLM2: AiTopic[] = [
  {
    slug: 'training-at-scale',
    title: 'Pretraining at scale',
    mono: 'PT',
    hue: 15,
    track: 'llm',
    short: 'Data pipelines, compute budgets, mixture of experts, mixed precision and how big models are split across GPUs.',
    why: 'AI engineer and research engineer loops ask how a large model is actually trained: where the data comes from, how compute is budgeted and how the model fits across hundreds of GPUs.',
    ideas: [
      {
        h: 'Data is the first lever',
        body: 'Pretraining quality depends more on data than on architecture tweaks. A typical pipeline crawls or licenses text and code, extracts clean text, removes duplicates, filters for quality and safety, removes personal data where needed, and mixes sources in chosen proportions.',
        points: ['Deduplication (exact and near-duplicate with MinHash) stops the model memorising repeated pages and wasting compute.', 'Quality filters range from simple heuristics to small classifiers trained to spot good text.', 'Data mixture (web, code, books, maths, multilingual) is tuned with small proxy runs.', 'Benchmark contamination checks remove test questions that leaked into training data.'],
      },
      {
        h: 'Budgeting compute',
        body: 'Training compute is about 6 × parameters × tokens floating-point operations (2 for the forward pass, 4 for the backward). Compute-optimal scaling (Chinchilla) found that for a fixed budget, parameters and tokens should grow together, roughly 20 tokens per parameter. In practice models are often trained far beyond that, because a smaller model trained longer is cheaper to serve.',
      },
      {
        h: 'Mixture of experts',
        body: 'An MoE layer replaces one big feed-forward block with many expert blocks and a router that sends each token to a few of them (for example 2 of 8). Total parameters grow a lot while compute per token stays close to a dense model of the active size.',
        points: ['A load-balancing loss stops the router from sending everything to a few favourite experts.', 'All experts must sit in memory, so MoE saves compute, not memory.', 'Experts are spread across GPUs (expert parallelism), which adds all-to-all communication.'],
      },
      {
        h: 'Mixed precision and stability',
        body: 'Training runs mostly in bf16, which keeps float32’s range with less precision, while optimizer states and a master copy of weights stay in float32. Large runs still hit loss spikes.',
        points: ['Common fixes: learning-rate warmup and cosine or linear decay, gradient clipping, careful initialisation, normalising queries and keys, and lowering the learning rate.', 'When a spike does not recover, teams roll back to an earlier checkpoint and skip or reorder the data that triggered it.'],
      },
      {
        h: 'Splitting a model across GPUs',
        body: 'A model with tens of billions of parameters plus optimizer state does not fit on one GPU, so training combines several kinds of parallelism.',
        points: ['Data parallelism: each GPU has a full copy and its own batch; gradients are averaged with all-reduce.', 'Sharded data parallelism (ZeRO, FSDP): split optimizer states, gradients and even weights across GPUs and gather them when needed.', 'Tensor parallelism: split individual matrix multiplies across GPUs inside a node with fast links.', 'Pipeline parallelism: put different layers on different GPUs and stream micro-batches through to keep them busy.', 'Activation checkpointing recomputes activations in the backward pass to save memory.'],
      },
    ],
    formulas: [
      { name: 'Training compute', expr: 'C ≈ 6 · N · D FLOPs (N parameters, D tokens)' },
      { name: 'Chinchilla rule of thumb', expr: 'D ≈ 20 · N for compute-optimal training' },
      { name: 'Training memory per parameter (Adam, mixed precision)', expr: '≈ 16 bytes: 2 weights + 2 grads + 12 fp32 master + Adam moments' },
      { name: 'MoE active compute', expr: 'FLOPs per token ∝ shared params + k × expert size' },
    ],
    pitfalls: [
      'Scaling up a recipe that was never validated with small proxy runs.',
      'Forgetting optimizer state when estimating memory: Adam needs far more than the weights.',
      'Leaving test benchmarks in the training data and reporting inflated scores.',
      'Using a very high learning rate without warmup on a large model.',
    ],
    qa: [
      { kind: 'core', q: 'How much GPU memory does it take to train a 7B model with Adam?', a: 'With mixed precision, each parameter needs about 2 bytes for bf16 weights, 2 for gradients, 4 for a float32 master copy and 8 for Adam’s two moments, roughly 16 bytes. For 7B parameters that is about 112 GB before activations, so it does not fit on one 80 GB GPU. You shard optimizer state and weights across GPUs with ZeRO or FSDP, use activation checkpointing, or switch to a parameter-efficient method such as LoRA if full training is not needed.' },
      { kind: 'core', q: 'What did the Chinchilla paper change?', a: 'Earlier scaling work suggested putting most extra compute into bigger models. Chinchilla showed that for a fixed compute budget, parameters and training tokens should scale roughly equally, around 20 tokens per parameter, and that many large models of the time were under-trained. A 70B model trained on 1.4 trillion tokens beat a much larger model with the same compute. Today, because inference cost matters, models are often trained on far more tokens than this optimum.' },
      { kind: 'core', q: 'Explain data, tensor and pipeline parallelism.', a: 'Data parallelism copies the model to every GPU, gives each a different slice of the batch and averages gradients. It is simple but needs the model to fit on one GPU, unless states are sharded with ZeRO or FSDP. Tensor parallelism splits each large matrix multiply across GPUs, which needs very fast links, so it stays inside a node. Pipeline parallelism places groups of layers on different GPUs and streams micro-batches through, with some idle bubble time. Large runs combine all three.' },
      { kind: 'core', q: 'How does a mixture-of-experts layer work?', a: 'A small router network scores each token against all experts, and the token goes only to the top-k experts (often 1 or 2). Their outputs are combined using the router weights. So each token uses a fraction of the parameters, giving a much bigger model for similar compute per token. Training adds a load-balancing loss so experts are used evenly, and a capacity limit drops or reroutes tokens when an expert is overloaded.' },
      { kind: 'deep', q: 'Why bf16 rather than fp16 for training?', a: 'Both use 16 bits. fp16 has more precision but a small exponent range, so large activations overflow and small gradients underflow, which needs loss scaling to manage. bf16 keeps the same 8-bit exponent as float32, so it has the same range and rarely overflows, at the cost of fewer mantissa bits. For large models that range matters more than the extra precision, so bf16 has become the default.' },
      { kind: 'deep', q: 'Your large training run has a sudden loss spike. What do you do?', a: 'Check whether it recovers on its own. If not, look at gradient norms, attention logits and specific layers around the spike, and at the batches just before it for bad data. Typical fixes: roll back to the last good checkpoint, lower the learning rate or extend warmup, tighten gradient clipping, skip the offending batches, and add stabilisers such as normalising queries and keys or z-loss on the output logits.' },
      { kind: 'deep', q: 'What is the difference between pretraining, mid-training and post-training?', a: 'Pretraining teaches broad knowledge and language from trillions of tokens of mostly unlabelled text with next-token prediction. Mid-training continues on smaller, higher-quality or specialised data, such as maths, code or long documents to extend the context window. Post-training shapes behaviour: supervised fine-tuning on instructions and conversations, preference optimisation, and RL with verifiable rewards for reasoning.' },
      { kind: 'design', q: 'You have a budget for one large training run. How do you de-risk it?', a: 'Run a ladder of small models with the same recipe to fit scaling curves and predict the big run’s loss. Validate the data mixture and tokenizer on proxies. Test the full distributed setup at scale for throughput, checkpointing and recovery from node failures before the real run. During training, monitor loss, gradient norms and evaluation benchmarks continuously, keep frequent checkpoints, and decide in advance what a spike or divergence triggers.' },
    ],
    reading: [
      { label: 'Training Compute-Optimal LLMs (Chinchilla)', url: 'https://arxiv.org/abs/2203.15556' },
      { label: 'Scaling Laws for Neural Language Models', url: 'https://arxiv.org/abs/2001.08361' },
      { label: 'ZeRO: Memory Optimizations', url: 'https://arxiv.org/abs/1910.02054' },
      { label: 'Switch Transformers (mixture of experts)', url: 'https://arxiv.org/abs/2101.03961' },
    ],
  },
  {
    slug: 'llm-inference',
    title: 'LLM inference and optimisation',
    mono: 'Inf',
    hue: 45,
    track: 'llm',
    short: 'Quantisation, FlashAttention, paged KV caches, batching, speculative decoding and distillation.',
    why: 'Shipping LLMs is mostly an inference problem. AI engineer interviews ask how you would make a model faster and cheaper without making it worse.',
    ideas: [
      {
        h: 'Two phases with different bottlenecks',
        body: 'Prefill processes the whole prompt in parallel and is limited by compute. Decode produces one token at a time, rereads all the weights and the KV cache for each token, and is limited by memory bandwidth. Most optimisations target one of the two.',
      },
      {
        h: 'Quantisation',
        body: 'Store weights (and sometimes activations and the KV cache) in fewer bits: 8-bit or 4-bit instead of 16. Fewer bytes to read means faster decoding and room for bigger batches.',
        points: ['Weight-only quantisation (GPTQ, AWQ) keeps activations in 16-bit and works well down to about 4 bits.', 'Outlier channels make naive rounding hurt quality; methods protect or rescale them.', 'Always measure quality on your own task after quantising, not only on perplexity.'],
      },
      {
        h: 'Attention kernels and KV cache management',
        body: 'FlashAttention computes exact attention in tiles that stay in fast on-chip memory, never writing the full attention matrix, which saves memory and time. PagedAttention (vLLM) stores the KV cache in fixed-size blocks like virtual-memory pages, so there is little wasted space and sequences can share prefixes.',
        points: ['Grouped-query attention shares keys and values across groups of heads, shrinking the KV cache several times.', 'Prefix caching reuses the KV cache of a shared system prompt across requests.', 'Sliding-window attention caps the cache for very long contexts.'],
      },
      {
        h: 'Batching',
        body: 'Decoding one sequence leaves the GPU mostly idle, so servers batch many requests. Continuous (in-flight) batching adds new requests and removes finished ones at every step instead of waiting for a whole batch to finish, which raises throughput a lot. Bigger batches improve throughput but raise latency per user, so you tune to your latency target.',
      },
      {
        h: 'Fewer expensive steps',
        body: 'Speculative decoding has a small draft model (or extra heads) propose several tokens that the big model checks in one parallel pass, keeping the same output distribution. Distillation trains a small student to mimic a large teacher. Routing sends easy requests to a cheap model and hard ones to a strong model.',
      },
    ],
    formulas: [
      { name: 'Weight memory', expr: 'bytes = params × bits / 8' },
      { name: 'KV cache size', expr: '2 × layers × kv_heads × head_dim × seq_len × batch × bytes' },
      { name: 'Decode speed bound (one sequence)', expr: 'tokens/s ≲ memory bandwidth / model bytes' },
      { name: 'Arithmetic intensity', expr: 'FLOPs / bytes moved; low = memory-bound' },
    ],
    pitfalls: [
      'Quantising and checking only average perplexity, while a specific capability (maths, code, a language) quietly breaks.',
      'Measuring throughput at a batch size you could never serve within your latency target.',
      'Ignoring time to first token for long prompts while optimising only tokens per second.',
      'Running out of KV cache memory under load because sequence length was not capped.',
    ],
    qa: [
      { kind: 'core', q: 'What is the difference between prefill and decode, and why does it matter?', a: 'Prefill runs the whole prompt through the model at once; it is a large matrix multiply that keeps the GPU busy, so it is compute-bound and sets time to first token. Decode generates one token per step, reading every weight and the growing KV cache to do a small amount of maths, so it is memory-bandwidth-bound and sets tokens per second. Optimisations differ: batching and quantisation help decode most, while chunked prefill, prefix caching and faster attention help prefill.' },
      { kind: 'core', q: 'How does quantisation speed up inference, and what does it cost?', a: 'Decoding is limited by how many bytes of weights must be read per token. Going from 16-bit to 4-bit weights cuts those bytes by four, so each step is faster and more memory is left for the KV cache and bigger batches. The cost is rounding error. Good methods calibrate on sample data, use per-group scales and handle outlier channels, so 8-bit is usually near-lossless and 4-bit costs a little. You must re-check quality on the tasks you care about.' },
      { kind: 'core', q: 'What does FlashAttention change?', a: 'Standard attention writes the full N × N score matrix to GPU memory, then reads it back for the softmax and the multiply by V. FlashAttention splits Q, K and V into tiles that fit in fast on-chip memory, computes softmax incrementally with a running maximum and sum, and never stores the full matrix. The result is exactly the same attention, with memory that grows linearly in sequence length and a large speed-up because far less data moves.' },
      { kind: 'core', q: 'What is continuous batching?', a: 'Static batching waits until every sequence in a batch finishes, so short requests sit idle while long ones generate. Continuous batching makes scheduling decisions at every decoding step: finished sequences leave, new requests join, and the GPU stays full. Combined with paged KV cache memory, it is the main reason modern servers such as vLLM reach much higher throughput.' },
      { kind: 'deep', q: 'What are multi-query and grouped-query attention?', a: 'In standard multi-head attention every head has its own keys and values, so the KV cache scales with the number of heads. Multi-query attention shares one key and value head across all query heads, shrinking the cache drastically but costing some quality. Grouped-query attention is the middle ground: groups of query heads share a key–value head, for example 8 groups for 64 heads, giving most of the memory saving with almost no quality loss.' },
      { kind: 'deep', q: 'How does knowledge distillation work for LLMs?', a: 'A large teacher model produces outputs, ideally full probability distributions over tokens, on a large set of prompts. A smaller student is trained to match those distributions, usually by minimising KL divergence, or simply by fine-tuning on the teacher’s generated text. Soft targets carry more information than single labels, such as which wrong answers are nearly right. The student keeps much of the teacher’s quality on the target tasks at a fraction of the serving cost.' },
      { kind: 'design', q: 'Your chatbot’s p95 latency is too high. How do you investigate?', a: 'Split latency into queueing, time to first token and decode time, and look at how each varies with prompt length and load. Long prompts point to prefill: trim the prompt, cache shared prefixes, chunk prefill. Slow decoding points to model size or bandwidth: quantise, use speculative decoding or a smaller or distilled model. Queueing points to capacity or batch settings: autoscale, tune batch limits, or route simple requests to a cheaper model. Streaming tokens improves perceived latency on top of all this.' },
      { kind: 'design', q: 'Estimate the KV cache for a 32-layer model with 8 KV heads of size 128 at 32k context.', a: 'Per token: 2 (keys and values) × 32 layers × 8 heads × 128 dims × 2 bytes in bf16 = 131,072 bytes, about 128 KB. At 32,768 tokens that is 4 GB for one sequence. Serving 16 such sequences at once needs 64 GB of cache on top of the weights, which is why grouped-query attention, KV cache quantisation and paging matter so much for long contexts.' },
    ],
    reading: [
      { label: 'FlashAttention', url: 'https://arxiv.org/abs/2205.14135' },
      { label: 'Efficient Memory Management with PagedAttention (vLLM)', url: 'https://arxiv.org/abs/2309.06180' },
      { label: 'GQA: Grouped-Query Attention', url: 'https://arxiv.org/abs/2305.13245' },
      { label: 'AWQ: Activation-aware Weight Quantization', url: 'https://arxiv.org/abs/2306.00978' },
      { label: 'Fast Inference via Speculative Decoding', url: 'https://arxiv.org/abs/2211.17192' },
    ],
  },
  {
    slug: 'prompting',
    title: 'Prompting and reasoning',
    mono: 'Pr',
    hue: 60,
    track: 'llm',
    short: 'Writing prompts that work, structured outputs, chain of thought, reasoning models and test-time compute.',
    why: 'Most AI engineering starts with a prompt. Interviewers want to see that you treat prompts like code: specified, tested and measured.',
    ideas: [
      {
        h: 'A good prompt is a clear spec',
        body: 'Say who the model is acting as, what the task is, what inputs it gets, what a good answer looks like, the constraints, and the exact output format. Put stable instructions in the system prompt and variable data clearly separated, for example in tagged sections.',
        points: ['Few-shot examples show the format and edge cases better than description, but they also bias the answer towards their content.', 'Ask for the format you will parse, and validate it.', 'Keep prompts in version control and test each change against an eval set.'],
      },
      {
        h: 'Structured output',
        body: 'When code consumes the answer, ask for JSON matching a schema. Many APIs support constrained decoding or tool schemas that guarantee valid structure. Still validate fields, because valid JSON can hold wrong values.',
      },
      {
        h: 'Chain of thought and test-time compute',
        body: 'Asking the model to reason step by step before answering improves accuracy on maths, logic and multi-step tasks, because each generated token gives it more computation. Reasoning models are trained with RL to produce long internal reasoning, and you can trade more thinking tokens for better answers.',
        points: ['Self-consistency: sample several reasoning paths and take the majority answer.', 'Verifier or best-of-n: generate several answers and pick the best with a checker or reward model.', 'More reasoning costs latency and money, so set a budget per task.'],
      },
      {
        h: 'Decomposition beats one giant prompt',
        body: 'Split complex jobs into steps: classify, then route to a specialised prompt; extract, then validate, then summarise. Each step is easier to test and to fix, and cheaper models can handle the simple steps.',
      },
      {
        h: 'Failure modes to design for',
        body: 'Models can hallucinate facts, ignore an instruction buried in a long prompt, drift from the format, or follow instructions hidden in user-supplied content. Grounding with retrieval, asking the model to cite sources, placing key instructions clearly, and treating external text as data all reduce these.',
      },
    ],
    pitfalls: [
      'Tweaking a prompt until one example looks good, with no eval set to catch regressions.',
      'Parsing free-form text with regular expressions instead of asking for structured output.',
      'Stuffing every instruction into one long prompt so key rules get lost.',
      'Mixing untrusted user text with instructions without marking it as data.',
    ],
    qa: [
      { kind: 'core', q: 'Why does chain-of-thought prompting help?', a: 'A transformer does a fixed amount of computation per generated token. Writing out intermediate steps gives the model more tokens, and therefore more computation, to work through a problem, and each step conditions on the previous ones, so it can break a hard problem into easy pieces. It helps most on multi-step maths, logic and planning, and helps little on simple recall. The reasoning text is not guaranteed to be the true cause of the answer, so check the final answer, not just the explanation.' },
      { kind: 'core', q: 'Zero-shot vs few-shot prompting?', a: 'Zero-shot gives only instructions. Few-shot adds a handful of input–output examples. Examples are the fastest way to pin down format, tone and tricky edge cases, and they help weaker models a lot. Downsides: longer prompts, and the model may copy surface features of the examples. Choose varied examples that cover the edge cases, and with strong instruction-following models try zero-shot with a precise spec first.' },
      { kind: 'core', q: 'How do you reliably get JSON out of a model?', a: 'Give a schema and an example, and use the provider’s structured output or tool-calling mode when available, which constrains decoding to valid JSON. Validate against the schema in code, and on failure retry with the validation error in the prompt. Keep the schema small and flat where possible, use enums for categorical fields, and allow an explicit “unknown” value so the model is not forced to invent one.' },
      { kind: 'core', q: 'How do you improve a prompt systematically?', a: 'Build an eval set of realistic inputs with expected outputs or grading criteria, including hard and edge cases. Measure the current prompt. Read failures and group them by cause. Change one thing at a time, such as clearer instructions, a better example or a split into steps, and re-run the whole set to check you fixed the failures without breaking others. Keep the best version in version control with its scores.' },
      { kind: 'deep', q: 'What is test-time compute scaling?', a: 'Instead of only making models bigger, you let them spend more computation per question at inference: longer reasoning, sampling many candidates and voting, or searching with a verifier. On reasoning tasks accuracy keeps rising as this budget grows, sometimes letting a smaller model match a larger one. Reasoning models are trained with RL on verifiable problems to use long reasoning well. The trade-off is latency and cost per answer.' },
      { kind: 'deep', q: 'What is self-consistency?', a: 'Sample several independent chain-of-thought answers at a non-zero temperature and pick the final answer that appears most often. Different reasoning paths make different mistakes, but correct paths tend to agree, so majority voting improves accuracy on maths and logic. It multiplies cost by the number of samples, and needs answers that can be compared, like numbers or options.' },
      { kind: 'design', q: 'Design the prompts for a support assistant that must never promise refunds.', a: 'Use a system prompt that states the role, the allowed actions and the hard rules, including that refunds are only handled by a human with a fixed handover message. Route first with a classifier step (billing, technical, refund request), and send refund requests to the handover path directly. Ground answers in retrieved policy documents. Add an output check, a rule or small model, that blocks any reply promising money. Build an eval set of adversarial customer messages that try to extract a refund promise and run it on every change.' },
    ],
    reading: [
      { label: 'Chain-of-Thought Prompting', url: 'https://arxiv.org/abs/2201.11903' },
      { label: 'Self-Consistency Improves Chain of Thought', url: 'https://arxiv.org/abs/2203.11171' },
      { label: 'Anthropic prompt engineering guide', url: 'https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview' },
    ],
  },
  {
    slug: 'multimodal',
    title: 'Multimodal models',
    mono: 'MM',
    hue: 320,
    track: 'llm',
    short: 'CLIP, vision-language models, audio, and how images, text and actions share one model.',
    why: 'Physical AI needs models that see, read and act. Interviewers ask how images become tokens, how CLIP is trained and how a VLM is put together.',
    ideas: [
      {
        h: 'Contrastive image–text learning (CLIP)',
        body: 'Train an image encoder and a text encoder together on hundreds of millions of image–caption pairs. In each batch, the matching image and caption should have the highest similarity, and every other pairing should be low. The result is a shared embedding space where images and text can be compared directly, enabling zero-shot classification and image search.',
      },
      {
        h: 'Vision-language models',
        body: 'A common recipe: a pretrained vision encoder turns the image into patch features, a small projector maps them into the language model’s token space, and the LLM reads image tokens and text tokens together. Training first aligns the projector on captioned images, then fine-tunes on instruction data with images.',
        points: ['Image resolution and the number of image tokens drive both quality (reading small text) and cost.', 'Tiling a large image into crops helps with documents and screenshots.', 'Some models instead train on interleaved images and text from the start.'],
      },
      {
        h: 'Audio and video',
        body: 'Speech is turned into tokens with an audio encoder or a neural codec; speech recognition models like Whisper are encoder–decoders over audio spectrograms. Video adds a time axis, so models sample frames and compress them, because tokens add up quickly.',
      },
      {
        h: 'Actions as another modality',
        body: 'Vision-language-action models add robot actions as outputs, either as discrete tokens in the vocabulary or through a continuous action head (diffusion or flow matching) attached to the VLM. The language model brings general knowledge; robot data grounds it in physical control.',
      },
    ],
    formulas: [
      { name: 'CLIP similarity', expr: 'sᵢⱼ = cos(img_i, txt_j) / τ' },
      { name: 'Symmetric InfoNCE loss', expr: 'L = ½ [CE(S, I) + CE(Sᵀ, I)] over the batch similarity matrix S' },
      { name: 'Image tokens for a ViT', expr: 'tokens = (H / patch) × (W / patch)' },
    ],
    pitfalls: [
      'Downscaling images so far that text and small objects disappear.',
      'Assuming the VLM saw the image the way you did; ask it to describe what it sees when debugging.',
      'Spending most of the context budget on image tokens without measuring whether resolution helps the task.',
    ],
    qa: [
      { kind: 'core', q: 'How is CLIP trained, and how does it do zero-shot classification?', a: 'For a batch of N image–caption pairs, encode all images and all captions, normalise, and compute the N × N matrix of cosine similarities. A cross-entropy loss in both directions pushes each image towards its own caption and away from the other N − 1, and vice versa. For zero-shot classification, write a caption per class such as “a photo of a dog”, embed them, embed the image, and pick the class whose caption is most similar.' },
      { kind: 'core', q: 'How does a vision-language model put an image into an LLM?', a: 'A vision encoder (often a CLIP-style ViT) splits the image into patches and outputs one feature vector per patch. A projector, from a linear layer to a small MLP or a resampler that compresses many patches into fewer tokens, maps these into the LLM’s embedding size. These image tokens are placed in the sequence next to text tokens, and the LLM attends over both. Training aligns the projector first, then fine-tunes on image instruction data.' },
      { kind: 'deep', q: 'Why does batch size matter so much for contrastive learning?', a: 'Every other example in the batch serves as a negative. A larger batch gives more and harder negatives, so the model must make finer distinctions, which improves the embeddings. CLIP used batches of tens of thousands, gathered across many GPUs. Alternatives reduce the dependence on batch size, for example a sigmoid loss that scores each pair independently, or a memory bank of past embeddings.' },
      { kind: 'deep', q: 'What are the trade-offs in how many tokens an image uses?', a: 'More tokens (higher resolution or tiling) let the model read fine text, small parts and precise positions, which matters for documents, user interfaces and robot grasping. But tokens cost compute in every layer and fill the context, which hurts latency and how many images fit. Compressing with a resampler or pooling saves tokens but loses detail. The right setting depends on the task, so measure it.' },
      { kind: 'design', q: 'How would you build a model that answers questions about a robot’s camera feed?', a: 'Start from a pretrained VLM. Collect frames from the robot with questions and answers about objects, positions, states and safety, and include hard cases like clutter, glare and occlusion. Fine-tune the projector and part of the LLM, possibly with LoRA, while keeping the vision encoder mostly frozen. Evaluate on held-out scenes and question types, test latency on the target hardware, and add grounding outputs such as boxes or points if the answers will drive actions.' },
    ],
    reading: [
      { label: 'Learning Transferable Visual Models (CLIP)', url: 'https://arxiv.org/abs/2103.00020' },
      { label: 'Visual Instruction Tuning (LLaVA)', url: 'https://arxiv.org/abs/2304.08485' },
      { label: 'Robust Speech Recognition (Whisper)', url: 'https://arxiv.org/abs/2212.04356' },
    ],
  },
  {
    slug: 'llm-system-design',
    title: 'LLM system design',
    mono: 'SD',
    hue: 210,
    track: 'llm',
    short: 'Putting LLM features into production: architecture, guardrails, observability, cost and the classic design questions.',
    why: 'Most AI engineer loops include a design round. You are judged on clarifying requirements, choosing simple components, measuring quality and handling failure, not on naming the newest model.',
    ideas: [
      {
        h: 'A framework for the design round',
        body: 'Spend the first minutes on requirements before drawing anything.',
        points: ['Users, use cases and what success means (task completion, deflection rate, accuracy).', 'Scale and limits: requests per second, latency target, cost per request, data privacy.', 'Data: what knowledge the system needs, how fresh, who can see what.', 'Then the design: the simplest pipeline that could work, then evaluation, then safety, then scaling and cost.'],
      },
      {
        h: 'The usual building blocks',
        body: 'Gateway with authentication and rate limits, a router that picks a model by task and difficulty, retrieval over a document store, tools with strict schemas, the LLM call, output validation and guardrails, caching, and logging of every step with traces for debugging.',
      },
      {
        h: 'Guardrails at the edges',
        body: 'Check inputs for abuse, personal data and prompt injection; check outputs for policy violations, leaked data, unsupported claims and format errors. Keep permissions in code, not in the prompt: the model should only be able to call tools the user is allowed to use, and actions that change things need confirmation.',
      },
      {
        h: 'Evaluation and observability',
        body: 'Ship with an offline eval set, then add online signals: user feedback, edits, escalations and task completion. Log prompts, retrieved context, tool calls and outputs so failures can be replayed. Re-run evals on every prompt or model change, because providers update models and behaviour shifts.',
      },
      {
        h: 'Cost control',
        body: 'Cost is tokens times price. Trim prompts, cache repeated work (exact and semantic caches, prefix caching), route easy requests to small models, cap output length, and batch offline jobs. Estimate cost per request early, because it often decides the architecture.',
      },
    ],
    pitfalls: [
      'Jumping to an agent with many tools when a fixed workflow would be more reliable.',
      'Enforcing permissions in the prompt instead of in the code that runs tools.',
      'No evaluation plan, so nobody knows whether a change made things better.',
      'Forgetting latency and cost until the end of the interview.',
    ],
    qa: [
      { kind: 'design', q: 'Design a customer-support assistant for an online store.', a: 'Clarify: channels, languages, volume, which actions it may take (order status, returns), and the goal, such as resolving 40% of tickets without a human. Design: authenticate the user; classify intent; for questions, retrieve from help articles and policies and answer with citations; for account actions, call order tools scoped to that user, with confirmation for anything that changes an order; hand over to a human with a summary when confidence is low or the user asks. Evaluate with a labelled set of past tickets, then track resolution rate, escalations and satisfaction. Guardrails block refund promises and data from other customers. Control cost by routing simple intents to a small model and caching answers to common questions.' },
      { kind: 'design', q: 'Design a code-review bot for pull requests.', a: 'Trigger on a new or updated pull request. Gather the diff, the touched files with nearby context, related tests and repository conventions. Split large diffs by file and run a review prompt that looks for bugs, security issues and convention breaks, asking for structured findings with file, line, severity and a suggested fix. Filter findings with a second pass or rules to cut false positives, because noisy bots get ignored. Post only high-confidence comments. Measure the share of comments developers accept or resolve, and tune from that. Keep secrets out of prompts and respect repository permissions.' },
      { kind: 'design', q: 'Design semantic search over a company’s meeting transcripts.', a: 'Ingest transcripts with metadata (date, participants, team, access list). Chunk by speaker turns or topic segments with overlap, and store both embeddings and text for keyword search. At query time, filter by the user’s access rights first, run hybrid search, rerank the top candidates, and show snippets with links to the moment in the recording. Optionally generate a short answer with citations. Evaluate with real queries and relevance labels, and handle deletion requests by removing chunks and embeddings everywhere.' },
      { kind: 'core', q: 'How do you choose which model to use for a feature?', a: 'Start from the requirement: quality bar on your eval set, latency target, cost per request, context length, privacy and whether it must run on your own hardware. Test a strong model to see what is possible, then try cheaper and smaller ones until quality drops below the bar. Often the answer is a mix: a small fast model for most traffic and a strong one for hard cases, chosen by a router. Re-evaluate as new models appear.' },
      { kind: 'core', q: 'How would you reduce hallucinations in production?', a: 'Ground answers in retrieved sources and ask the model to cite them, and to say it does not know when the sources do not answer. Improve retrieval so the right context is present. Lower the temperature for factual tasks. Add a verification step that checks claims against the sources, or a rule that rejects answers without citations. Measure faithfulness on an eval set and monitor user reports, since no method removes hallucinations completely.' },
      { kind: 'deep', q: 'What is a semantic cache, and when is it risky?', a: 'A semantic cache stores past questions with their answers and their embeddings. A new question that is close enough to a cached one gets the stored answer without calling the model, which saves cost and latency for repeated questions. It is risky when small wording changes matter (different product, date or account), when answers depend on the user’s data or permissions, and when underlying information changes. Use strict thresholds, include user and context in the key, and set expiry.' },
      { kind: 'design', q: 'How would you roll out a new model version safely?', a: 'Run it on the offline eval set and compare with the current model on quality, safety, latency and cost. Shadow-test it on live traffic without showing users the results, and compare outputs. Then release to a small percentage of users behind a flag, watch online metrics and error reports, and widen gradually with a quick rollback path. Pin model versions in production so a provider update never changes behaviour without you noticing.' },
    ],
    reading: [
      { label: 'Chip Huyen: Building LLM applications for production', url: 'https://huyenchip.com/2023/04/11/llm-engineering.html' },
      { label: 'Anthropic: Building effective agents', url: 'https://www.anthropic.com/engineering/building-effective-agents' },
      { label: 'OWASP Top 10 for LLM applications', url: 'https://owasp.org/www-project-top-10-for-large-language-model-applications/' },
    ],
  },
];
