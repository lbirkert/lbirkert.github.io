---
title: "digit-recognition"
date: 2024-03-01
category: "Machine learning"
summary: "A digit classifier trained with numpy and backpropagation, no ML framework."
---

Backpropagation is much easier to trust after writing it once by hand. digit-recognition trains a digit classifier with only numpy and math, so every step from weight initialization to the gradient update sits in one file.

## Defining the network

MNIST comes from CSV files tracked with Git LFS. The pixels get scaled, labels turn into one hot vectors, and the network takes shape with 28 by 28 inputs, two hidden layers of ten nodes and an output layer of ten digits.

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

## Training with stochastic updates

A batch gets sampled, forward propagation runs, gradients are collected and one update is applied. Hidden layers use ReLU, the output uses softmax and the loss is mean squared error.

```python
    for (x, y) in random.sample(train_v, SAMPLE_SIZE):
        layers, output = forward_prop(x)

        for (i, gradient) in enumerate(backward_prop(layers, output, y)):
            gradients[i] += gradient

    for (i, gradient) in enumerate(gradients):
        controls[i] += (LEARNING_RATE / SAMPLE_SIZE) * gradient
```

A matplotlib window shows test images and predictions while the model learns. The reported accuracy lands around 96%.

## Checking what the number means

You may think 96% settles the question, but actually that number needs a closer look. The validation set is built from the training data.

```python
train_v = list(zip(train_x, train_y))
test_v = list(zip(train_x, train_y))
```

The softmax derivative uses `s * (1 - s)`, which belongs to sigmoid rather than softmax, while the loss is mean squared error. The committed virtual environment config carries an old absolute path. None of that makes the exercise useless. The number shows that the implementation works, and a proper test split is still needed before comparing it with anything.

## Finishing the documentation

The paperwork follows the code. The license arrives, the heading gets renamed, separators go in, the license text moves, the copyright line changes and the sections become bullet lists. Small typos survive, which is normal for documentation that follows the code instead of leading it.

## Links

- [Source](https://github.com/lbirkert/digit-recognition)
