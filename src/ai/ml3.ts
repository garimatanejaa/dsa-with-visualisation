import type { AiTopic } from './types';

export const ML3: AiTopic[] = [
  {
    slug: 'ml-system-design',
    title: 'ML system design',
    mono: 'MLS',
    hue: 240,
    track: 'ml',
    short: 'Recommendation, ranking, fraud and search systems: data, features, models, serving and monitoring.',
    why: 'Most ML engineer loops have a design round on a classic product system. You are judged on framing the problem, choosing metrics and handling data and serving, more than on the model itself.',
    ideas: [
      {
        h: 'A repeatable structure',
        body: 'Walk through the same steps every time, out loud.',
        points: ['Problem: what is the business goal, and how does it become an ML task (classification, ranking, regression)?', 'Metrics: an offline metric you can compute (AUC, NDCG, recall@k) and an online one you care about (engagement, revenue, fraud loss).', 'Data and labels: where labels come from, delays, noise and bias.', 'Features, model, training and validation split.', 'Serving: latency, scale, batch vs real time, fallbacks.', 'Monitoring and iteration: drift, retraining, A/B tests.'],
      },
      {
        h: 'Two-stage retrieval and ranking',
        body: 'With millions of candidates and a 100 ms budget, you cannot score everything with a heavy model. Candidate generation narrows millions to hundreds using cheap methods: embedding nearest-neighbour search (two-tower models), popularity, co-visitation and rules. A ranking model then scores those hundreds with rich features. A final re-ranking step adds diversity, freshness and business rules.',
      },
      {
        h: 'Features and the feature store',
        body: 'Features come from the user, the item, the context and their interactions, computed in batch (long-term counts) or streaming (last few minutes). A feature store serves the same feature definitions online for prediction and offline for training, which prevents training–serving skew. Point-in-time joins make sure training only uses feature values that existed at the time of each example.',
      },
      {
        h: 'Labels and feedback loops',
        body: 'Labels are often implicit (clicks, watches, purchases) and biased: users only click what you showed them, and higher positions get more clicks regardless of quality. Correct for position bias, keep some exploration traffic, and be aware that a model trained on its own recommendations can narrow what users see over time.',
      },
      {
        h: 'Serving and monitoring',
        body: 'Decide what can be precomputed (embeddings, candidate lists) and what must be computed per request. Cache aggressively, set timeouts with sensible fallbacks, and monitor input feature distributions, prediction distributions, latency and the business metric. Retrain on a schedule or when drift is detected.',
      },
    ],
    formulas: [
      { name: 'Recall@k', expr: '|relevant ∩ top-k| / |relevant|' },
      { name: 'DCG', expr: 'DCG@k = Σᵢ (2^{relᵢ} − 1) / log₂(i + 1)' },
      { name: 'NDCG', expr: 'NDCG@k = DCG@k / ideal DCG@k' },
      { name: 'Two-tower score', expr: 'score(u, i) = f(user) · g(item)' },
    ],
    pitfalls: [
      'Optimising clicks when the real goal is long-term satisfaction or revenue.',
      'Random train/test splits on time-ordered data.',
      'Computing features differently in training and in serving.',
      'Ignoring cold start for new users and new items.',
    ],
    qa: [
      { kind: 'design', q: 'Design a video recommendation system.', a: 'Goal: more satisfying watch time, measured online by watch time and return visits, offline by recall@k for retrieval and NDCG for ranking. Candidate generation: a two-tower model embedding users and videos for nearest-neighbour search, plus sources like subscriptions, trending and co-watched videos, giving a few hundred candidates. Ranking: a model with user history, video features, context and cross features, predicting several outcomes (click, watch time, like, skip) combined into one score. Re-rank for diversity and freshness and apply policy filters. Handle cold start with content features and exploration. Retrain daily, monitor drift, and launch with A/B tests.' },
      { kind: 'design', q: 'Design a real-time fraud detection system for card payments.', a: 'Every transaction must be scored in tens of milliseconds. Labels come from chargebacks and analyst reviews, delayed by weeks, and fraud is rare, so use precision–recall metrics at the operating point and measure fraud loss caught versus good customers blocked. Features: transaction amount and merchant, device and location, and velocity features from a streaming feature store (spend in the last hour, new device, distance from last purchase). Model: gradient-boosted trees for speed and accuracy, plus rules for known patterns. Route scores into approve, step-up verification or decline. Fraudsters adapt, so monitor drift and retrain often.' },
      { kind: 'design', q: 'Design the ranking for a search engine on an e-commerce site.', a: 'Clarify: the query volume, catalogue size and goal (purchases per search). Retrieve candidates with a mix of keyword search (BM25 with spelling and synonym handling) and semantic embedding search. Rank with a learning-to-rank model using query–product relevance, product quality, price, popularity and personalisation features, trained on clicks and purchases corrected for position bias, with a pairwise or listwise loss. Evaluate with NDCG on judged queries and online conversion, and handle no-result and long-tail queries separately.' },
      { kind: 'core', q: 'What is training–serving skew and how do you prevent it?', a: 'It is when the model sees features computed differently in production than in training, for example a different time window, a missing default, or a bug in one of two separate code paths. The model then performs worse than offline tests predicted. Prevent it by using one feature definition for both (a feature store), logging the exact features used at serving time and training on those logs, and comparing feature distributions between training and live traffic.' },
      { kind: 'core', q: 'How do you handle cold start in recommendations?', a: 'New users: use context (location, device, referral), ask for a few preferences at sign-up, show popular and diverse items, and adapt quickly from the first interactions. New items: use content features (text, images, category, creator) so the model can score them before any interactions, and give them a controlled amount of exploration traffic to collect feedback. Two-tower models with content features help with both.' },
      { kind: 'deep', q: 'What is position bias and how do you correct for it?', a: 'Items shown higher get more clicks partly just because of their position, so click data overstates top items and understates lower ones. Corrections: estimate the probability of a user examining each position (with randomised swaps or click models) and weight clicks by its inverse; include position as a feature during training and set it to a constant at prediction time; or keep a small randomised slice of traffic for unbiased data.' },
      { kind: 'deep', q: 'Offline metrics improved but the A/B test was flat. Why might that be?', a: 'The offline metric may not match what users value, for example higher click AUC but no change in purchases. Offline evaluation uses logged data shaped by the old model, so new recommendations it never showed cannot be judged fairly. Training–serving skew or latency increases can cancel the gain. The test may lack power to detect a small effect, or novelty and learning effects may hide it. Check each before concluding the model does not help.' },
    ],
    reading: [
      { label: 'Deep Neural Networks for YouTube Recommendations', url: 'https://dl.acm.org/doi/10.1145/2959100.2959190' },
      { label: 'Chip Huyen: Designing Machine Learning Systems notes', url: 'https://huyenchip.com/machine-learning-systems-design/toc.html' },
      { label: 'Google: Rules of Machine Learning', url: 'https://developers.google.com/machine-learning/guides/rules-of-ml' },
    ],
  },
  {
    slug: 'ml-coding',
    title: 'ML coding round',
    mono: '</>',
    hue: 0,
    track: 'ml',
    short: 'What to implement from scratch in NumPy or PyTorch: softmax, attention, k-means, logistic regression, a training loop.',
    why: 'Many AI and ML interviews include a coding round where you implement a model piece without libraries. These are the usual ones and the steps to get them right.',
    ideas: [
      {
        h: 'How to approach the round',
        body: 'State input and output shapes first, write the simplest correct version, then vectorise. Test on a tiny example you can check by hand, and say out loud how you avoid numerical problems.',
        points: ['Keep track of shapes in comments, for example (B, T, D).', 'Prefer vectorised NumPy over Python loops, but get it right first.', 'Check gradients numerically with finite differences when you write a backward pass.'],
      },
      {
        h: 'Logistic regression with gradient descent',
        body: 'Initialise w and b to zero. Repeat: compute z = Xw + b, p = sigmoid(z), the loss −mean(y log p + (1 − y) log(1 − p)), the gradients dw = Xᵀ(p − y)/n and db = mean(p − y), and step w −= lr·dw, b −= lr·db. Clip p away from 0 and 1 before the log.',
      },
      {
        h: 'Scaled dot-product attention',
        body: 'Given Q (T, d), K (T, d) and V (T, d_v): scores = Q Kᵀ / √d; for a causal mask set scores above the diagonal to −∞; subtract the row maximum, exponentiate and divide by the row sum; return weights @ V. For multi-head, reshape (B, T, H·d) to (B, H, T, d), attend per head, then merge back.',
      },
      {
        h: 'k-means',
        body: 'Pick k starting centres from the data. Loop: compute squared distances between all points and centres with broadcasting, assign each point to its closest centre, move each centre to the mean of its points (keep the old centre if a cluster is empty), and stop when assignments stop changing or after a maximum number of iterations.',
      },
      {
        h: 'A PyTorch training loop',
        body: 'For each epoch and batch: model.train(), forward pass, compute loss, optimizer.zero_grad(), loss.backward(), optional gradient clipping, optimizer.step(), scheduler step. For validation: model.eval() and torch.no_grad(). Move tensors to the same device, and log the loss.',
      },
    ],
    formulas: [
      { name: 'Pairwise squared distances', expr: '‖x − c‖² = ‖x‖² − 2 x·c + ‖c‖²' },
      { name: 'Logistic regression gradient', expr: '∂L/∂w = Xᵀ(σ(Xw + b) − y) / n' },
      { name: 'Attention', expr: 'softmax(QKᵀ / √d + mask) V' },
      { name: 'Numerical gradient check', expr: '(f(θ + ε) − f(θ − ε)) / 2ε' },
    ],
    pitfalls: [
      'Forgetting optimizer.zero_grad(), so gradients accumulate across steps.',
      'Leaving dropout and batch norm in training mode during evaluation.',
      'Mixing up the axis for softmax or the mean.',
      'Writing a nested Python loop over all pairs of points when broadcasting does it in one line.',
    ],
    qa: [
      { kind: 'core', q: 'Implement softmax for a batch of logits. What do you watch out for?', a: 'For an array of shape (B, C), subtract the maximum of each row (keepdims so it broadcasts), exponentiate, and divide by the row sum, again with keepdims. Subtracting the maximum prevents overflow and does not change the result. Make sure the reduction is over the class axis, and for the loss compute log-softmax as x − max − log(sum(exp(x − max))) instead of taking the log of the softmax output.' },
      { kind: 'core', q: 'Implement causal multi-head self-attention. Walk through the shapes.', a: 'Input x is (B, T, D). Project with three linear layers to Q, K, V of shape (B, T, D), reshape each to (B, T, H, D/H) and transpose to (B, H, T, D/H). Scores = Q @ Kᵀ over the last two axes, giving (B, H, T, T), divided by √(D/H). Add a mask with −∞ above the diagonal so each position only sees itself and earlier ones. Softmax over the last axis, multiply by V to get (B, H, T, D/H), transpose and reshape back to (B, T, D), and apply an output projection.' },
      { kind: 'core', q: 'Write the gradient of the mean squared error for linear regression.', a: 'Predictions ŷ = Xw + b, loss L = (1/n) Σ (ŷ − y)². Then ∂L/∂w = (2/n) Xᵀ(ŷ − y) and ∂L/∂b = (2/n) Σ(ŷ − y). In NumPy: err = X @ w + b − y; dw = 2 * X.T @ err / n; db = 2 * err.mean(). The closed-form solution, if asked, is w = (XᵀX)⁻¹Xᵀy, usually computed with a least-squares solver rather than an explicit inverse.' },
      { kind: 'core', q: 'Implement k-means in NumPy without loops over points.', a: 'Use the identity ‖x − c‖² = ‖x‖² − 2x·c + ‖c‖² to build an (n, k) distance matrix in one step: (X**2).sum(1)[:, None] − 2 * X @ C.T + (C**2).sum(1)[None, :]. Assign labels = argmin over axis 1. Update each centre as the mean of X[labels == j], keeping the old centre if the cluster is empty. Repeat until labels do not change. Mention k-means++ initialisation and running several restarts.' },
      { kind: 'deep', q: 'How would you check that your hand-written backward pass is correct?', a: 'Compare it with a numerical gradient. For each parameter (or a random sample of them), nudge it by a small ε up and down, compute the loss each time, and estimate the derivative as the difference divided by 2ε. Use float64, a small network and inputs, and compare with relative error, which should be around 1e-6 or smaller. Turn off randomness such as dropout during the check.' },
      { kind: 'deep', q: 'Implement batch normalisation’s forward pass for training and inference.', a: 'Training: for input (N, D), compute the mean and variance over the batch axis, normalise x̂ = (x − mean) / sqrt(var + ε), output γ·x̂ + β, and update running estimates, running = momentum·running + (1 − momentum)·batch_stat. Inference: use the running mean and variance instead of batch statistics, so a single example gives a deterministic output. Layer norm is the same idea but normalises over the feature axis for each example and needs no running statistics.' },
      { kind: 'design', q: 'Implement a tabular Q-learning agent for a small grid world.', a: 'Keep a table Q of shape (states, actions) initialised to zero. For each episode, reset; at each step choose an action epsilon-greedily (random with probability ε, else argmax Q[s]), take it, observe r and s′, and update Q[s, a] += α (r + γ · max Q[s′] · (not done) − Q[s, a]). Decay ε over episodes. Test by checking that the greedy policy reaches the goal and that values near the goal are higher.' },
    ],
    reading: [
      { label: 'Andrej Karpathy: Neural Networks: Zero to Hero', url: 'https://karpathy.ai/zero-to-hero.html' },
      { label: 'PyTorch tutorials', url: 'https://pytorch.org/tutorials/' },
      { label: 'NumPy broadcasting guide', url: 'https://numpy.org/doc/stable/user/basics.broadcasting.html' },
    ],
  },
];
