---
title: "digit-recognition"
date: 2024-03-01
category: "Machine learning"
summary: "A digit classifier trained with numpy and backpropagation, no ML framework."
---

I want to see how far I get without a machine learning framework. digit-recognition trains a digit classifier with only numpy and standard math.

The network takes 28 by 28 grayscale pixels, passes them through two hidden layers of ten nodes each and outputs ten digit scores. Hidden layers use ReLU, the output uses softmax, and the loss is mean squared error against a one hot target. I update the weights with stochastic backpropagation at a fixed learning rate and initialize them from a normal distribution, following Le Cun's paper.

Running `python3 main.py` starts training. Every so often a matplotlib window opens with test images and the predictions, so I can watch the model improve. My best run reaches about 96% accuracy.

## Links

- [Source](https://github.com/lbirkert/digit-recognition)
