# Models that learn, and policies that act

A school wants to prioritize which aging classroom thermometers to recalibrate, using recorded deviations and maintenance history. Labels only tell which devices were found faulty. The simplest supervised score is linear in features. Logistic regression places that score inside a sigmoid and produces a model probability. Calibration and causal effects of the resulting maintenance decision need separate evaluation.

## Stable loss and local sensitivity

For logit $z=w^Tx+b$ and target $y\in\{0,1\}$, the negative log-likelihood is $\log(1+e^z)-yz$. Avoid computing a nearly zero probability then taking its logarithm. The nonnegative counterpart $\max(z,0)-yz+\log(1+e^{-|z|})$ follows by factoring $e^z$ for positive $z$. The derivative is $\sigma(z)-y$, so each weight receives $(\sigma(z)-y)x_i$. This local derivative provides a reference for reverse-mode automatic differentiation. For $f(u,v)=uv+u$, the reverse pass accumulates into $u$ from both uses. Assigning instead of accumulating loses the direct contribution. In a directed computation graph reverse-mode applies the transposed local Jacobian to the incoming adjoint in reverse topological order, which accounts for every path to the output by the chain rule.

```{.python #PY-STABLE-LOGISTIC-001}
from math import exp as scalar_exp, log1p

def logistic_loss_and_gradient(logit, target):
    if target not in (0, 1):
        raise ValueError("target must be 0 or 1")
    t = scalar_exp(-abs(logit))
    if logit >= 0:
        loss = (1-target)*logit + log1p(t)
        gradient = -t / (1+t) if target else 1 / (1+t)
    else:
        loss = -target*logit + log1p(t)
        gradient = -1 / (1+t) if target else t / (1+t)
    return loss, gradient
```

The contract is a finite real logit and binary target; the operation and storage counts are constant in the fixed-precision model. The function avoids overflow and cancellation from subtracting a rounded probability of 1 in the positive-logit, positive-target branch. Exponent underflow for very large absolute logits remains expected at binary64 resolution. For $z=1000,y=0$ the loss and gradient are approximately 1000 and 1. For $z=0,y=1$ they are $\log 2$ and $-1/2$. A differential check should avoid saturation points if it estimates derivatives by a finite difference.

Linear regression with squared loss weights large residuals quadratically, useful under its noise model and sensitive to outliers. Decision trees split data by feature tests, allowing nonlinear partitions; depth and leaf size limit overfitting. Random forests decorrelate trees through choices such as resampling and random feature subsets. Boosting builds a sequence to repair residuals or optimize a surrogate. A support vector classifier controls a margin with a penalty for violations. k-means alternates between assigning to nearest centers and updating centers by the mean. Each fully defined step cannot raise within-cluster squared error, yet different initializations can produce distinct local solutions. DBSCAN groups density-connected neighborhoods and can recover irregular shapes under the chosen distance and neighborhood density scale. PCA finds a basis of maximal projected variance with orthogonality constraints; the first component is an eigendirection of centered covariance. High variance is not automatically predictive. Data standardization, sampling, regularization, train/test separation and confidence reporting are part of the model contract.

## From labels to sequential decisions

A repair robot can inspect, recalibrate or leave each device, with costs that affect later availability. A Markov decision process uses state, action, transition probabilities and reward. With discount $0\le\gamma<1$, the optimal finite-state Bellman operator is
$$
(TV)(s)=\max_a\sum_{s'}P(s'\mid s,a)\left[R(s,a,s')+\gamma V(s')\right].
$$
For two value vectors the max difference is bounded by the largest difference over actions, then by $\gamma\|V-W\|_\infty$ because transition weights sum to 1. Hence repeated value iteration converges to the unique fixed point, and the residual can bound error by $\|TV-V\|_\infty/(1-\gamma)$. At $\gamma=1$ that contraction proof stops working. Policy iteration alternates exact or approximate policy evaluation and improvement. In Q-learning an observed transition drives an update toward immediate reward plus a discounted maximum. Convergence depends on exploration, learning conditions and stationarity, not the formula alone.

Classical planning can apply A* when a model supplies deterministic state transitions, action costs and an admissible heuristic. In a two-player zero-sum finite game, minimax alternates max and min over child values; alpha–beta pruning uses a window within which a child can still influence the answer and preserves the minimax value. It does not guarantee that move ordering improves worst-case time. Monte Carlo tree search balances exploration of under-visited actions with estimated value. A hidden Markov model keeps a distribution over latent states when calibration records are incomplete. Filtering normalizes the product of predicted state mass and observation likelihood. Viterbi instead retains the maximum-scoring path, so it can disagree with the most likely final state computed by summing all paths.

For a lab uses one weight and two devices, show a scalar loss curve with proposed finite-difference probes and a separate Bellman table exposing each action's expected components. Include a counterexample where evaluating a policy on the same sequence used for tuning makes its future reward estimate unreliable. See [the presentation and lab contracts](../../08_INTERACTIVE_EXPERIENCES/V6_LAB_CONTRACTS.md).

[Creative and Implementation Freedom](../../00_START_HERE/MASTER_PROJECT_SPECIFICATION.md#creative-and-implementation-freedom)
