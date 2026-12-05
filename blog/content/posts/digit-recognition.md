---
title: "digit-recognition"
date: 2024-03-01
category: "Machine learning"
summary: "A digit classifier built from scratch with numpy and math, no ML framework."
---

digit-recognition is my attempt at training a neural network without PyTorch or TensorFlow. Only numpy and standard math.

The network takes 28 by 28 grayscale pixels, passes them through two hidden layers of ten nodes each, and outputs ten digit scores. Hidden layers use ReLU, the output uses softmax, and the loss is mean squared error against a one hot target. Weights are updated with plain stochastic backpropagation at a fixed learning rate and initialized from a normal distribution as in Le Cun's paper.

Running `python3 main.py` starts training. It periodically opens a matplotlib window with test images and the model's predictions so you can watch it improve. The best run reached about 96% accuracy.

## Links

- [Source](https://github.com/lbirkert/digit-recognition)
