---
title: "digit-recognition"
date: 2024-03-01
category: "Machine learning"
summary: "A digit classifier trained with numpy and backpropagation, no ML framework."
---

Backpropagation is much easier to trust after writing it once by hand. digit-recognition trains a digit classifier with only numpy and math, so every step from weight initialization to the gradient update sits in one file.

## 29 June 2024: one file, one afternoon

Let's start with the initial commit. `main.py` loads MNIST from CSV files tracked with Git LFS, scales pixels and turns labels into one hot vectors. The network has an input layer of 28 by 28 pixels, two hidden layers of ten nodes and an output layer of ten digits.

Weight initialization follows Le Cun's scale rule.

```python
def init_layer(nodes):
    """Initialize a layer"""
    if structure:
        controls.append(np.random.normal(
            scale=structure[-1] ** -0.5, # @LeCun et al.
            size=(structure[-1] + 1, nodes)
        ))
    structure.append(nodes)
```

Training is stochastic. A batch is sampled, forward propagation runs, gradients are collected and one update goes in.

```python
    for (x, y) in random.sample(train_v, SAMPLE_SIZE):
        layers, output = forward_prop(x)

        for (i, gradient) in enumerate(backward_prop(layers, output, y)):
            gradients[i] += gradient

    for (i, gradient) in enumerate(gradients):
        controls[i] += (LEARNING_RATE / SAMPLE_SIZE) * gradient
```

A matplotlib window shows test images and predictions while the model learns. The README from the first commit already claims about 96% accuracy.

## What the code actually measures

Let's now focus on what the reported number really means. A problem shows up when revisiting the file. The validation set is built from the training data.

```python
train_v = list(zip(train_x, train_y))
test_v = list(zip(train_x, train_y))
```

The softmax derivative uses `s * (1 - s)`, which belongs to sigmoid rather than softmax, while the loss is mean squared error. The committed `pyvenv.cfg` even carries an old absolute project path. None of that makes the exercise useless, but it changes how the number reads: this is a from scratch learning project, not a benchmark.

## July 2024: the README gets all the attention

Next step is the paperwork. The LICENSE arrives the day after the code. On 17 July six README only commits follow. The heading is renamed, separators are added, the license text moves, the copyright line changes and the sections become bullet lists. The typo "pleas" survives for a while, and the footer still says All Rights Reserved while the body says MIT. The learning is in the code from the first commit, and the documentation catches up slowly.

## Links

- [Source](https://github.com/lbirkert/digit-recognition)
