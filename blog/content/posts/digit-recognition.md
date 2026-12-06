---
title: "digit-recognition"
date: 2024-03-01
category: "Machine learning"
summary: "A neural network digit classifier implemented from scratch with NumPy, covering forward propagation, backpropagation and gradient descent."
---

Backpropagation is much easier to trust after writing it once by hand. `digit-recognition` trains a handwritten digit classifier using only NumPy and Python's math capabilities. There is no TensorFlow, PyTorch or other machine learning framework involved. Every step, from initializing the weights to calculating gradients and updating the network, is implemented explicitly.

The project uses the MNIST dataset to recognize handwritten digits from zero to nine. Besides being a practical introduction to neural networks, it provides an opportunity to understand what actually happens inside a classifier instead of treating it as a black box.

## Defining the network

MNIST consists of grayscale images containing handwritten digits. Each image has a resolution of 28 × 28 pixels, which gives us 784 individual pixel values.

Before feeding an image into the network, its pixels are normalized and flattened into a one-dimensional vector. The original pixel intensities range from 0 to 255, so scaling them to the interval [0, 1] makes the numerical values easier to work with during training.

The labels represent the actual digit and are converted into one-hot vectors. For example, the digit 3 becomes:

```python
[0, 0, 0, 1, 0, 0, 0, 0, 0, 0]
```

This representation gives the network ten output neurons, one for each possible digit.

### Network architecture

The classifier is a fully connected feedforward neural network with the following structure:

- Input layer: 784 neurons (28 × 28 pixels).
- First hidden layer: 10 neurons.
- Second hidden layer: 10 neurons.
- Output layer: 10 neurons (digits 0–9).

Every neuron in one layer connects to every neuron in the following layer.

```mermaid
flowchart LR
    A["Input layer<br/>784 neurons"] --> B["Hidden layer 1<br/>10 neurons"]
    B --> C["Hidden layer 2<br/>10 neurons"]
    C --> D["Output layer<br/>10 neurons"]

    style A fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    style B fill:#dcfce7,stroke:#16a34a,color:#14532d
    style C fill:#dcfce7,stroke:#16a34a,color:#14532d
    style D fill:#fef3c7,stroke:#d97706,color:#78350f
```

### Network visualization

The following diagram illustrates the structure of the neural network, including its fully connected layers and activation functions. Each circle represents a neuron, while the connecting lines represent the weights that determine how information travels between layers.

The colors distinguish the different stages of computation: blue represents the input layer, green represents the ReLU-activated hidden layers, and orange represents the Softmax output layer.

For readability, only a subset of neurons and connections is displayed.

The network contains three trainable layers. The input layer simply provides the pixel values; it does not perform any trainable computation.

Each connection has an associated weight, and each neuron has a bias. These parameters determine how strongly information from previous neurons influences the next layer.

For a layer with $n$ input neurons and $m$ output neurons, its weight matrix has dimensions $n \times m$. The bias can be represented as an additional row in that matrix.

Consequently, the complete network has three weight matrices:

| Layer | Matrix dimensions |
|---|---:|
| Input → Hidden 1 | 785 × 10 |
| Hidden 1 → Hidden 2 | 11 × 10 |
| Hidden 2 → Output | 11 × 10 |

The additional row represents the bias parameters.

### Weight initialization

The initial weights are random values sampled from a normal distribution. Their scale matters: weights that are too large or too small can make learning difficult.

The implementation follows LeCun-style fan-in scaling:

```python
def init_layer(nodes):
    """Initialize a layer"""
    if structure:
        controls.append(np.random.normal(
            scale=structure[-1] ** -0.5,
            size=(structure[-1] + 1, nodes)
        ))
    structure.append(nodes)
```

The standard deviation is proportional to the inverse square root of the number of input neurons:

$$
\sigma = \frac{1}{\sqrt{n_{\text{in}}}}
$$

This helps maintain a reasonable scale for the signals as they propagate through the network.

The bias row is included in the weight matrix, which makes the subsequent matrix multiplication convenient.

## Understanding forward propagation

Forward propagation is the process of passing an image through the network to obtain a prediction.

Each layer performs two operations:

1. Calculate a weighted sum of its inputs.
2. Apply an activation function to the result.

For a layer, the calculation can be expressed as:

$$
z = xW + b
$$

Here:

- $x$ represents the input activations.
- $W$ represents the weights.
- $b$ represents the biases.
- $z$ represents the weighted sums before activation.

The activation function then transforms the result:

$$
a = f(z)
$$

The resulting activations become the inputs for the next layer.

### ReLU activation

The hidden layers use the Rectified Linear Unit (ReLU) activation function:

$$
\operatorname{ReLU}(x) = \max(0,x)
$$

Negative values become zero, while positive values remain unchanged.

This introduces non-linearity into the network. Without nonlinear activation functions, stacking multiple linear layers would still be equivalent to a single linear transformation.

ReLU is computationally inexpensive and has a particularly simple derivative:

$$
\operatorname{ReLU}'(x) =
\begin{cases}
0 & x \leq 0 \\
1 & x > 0
\end{cases}
$$

The derivative tells backpropagation how much a neuron's output changes when its input changes.

The following chart illustrates the ReLU function:

```mermaid
xychart-beta
    title "ReLU activation function"
    x-axis "Input (x)" [-4, -3.5, -3, -2.5, -2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4]
    y-axis "Output" 0 --> 4
    line [0, 0, 0, 0, 0, 0, 0, 0, 0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4]
```

An important consequence is that neurons receiving negative inputs produce no activation and have a zero local derivative. Such neurons do not contribute a gradient through that ReLU operation for the current input.

### Softmax activation

The output layer uses softmax instead of ReLU.

Unlike ReLU, softmax operates on the complete vector of output values. It transforms the ten raw output scores (also called logits) into values that sum to one.

Its mathematical definition is:

$$
\operatorname{softmax}(z_i) =
\frac{e^{z_i}}{\sum_{j=1}^{10} e^{z_j}}
$$

Each output represents the normalized score associated with one digit.

For example, the output might look like this:

```python
[0.01, 0.02, 0.03, 0.82, 0.02,
 0.01, 0.02, 0.03, 0.02, 0.02]
```

The highest probability is at index 3, so the network predicts the digit 3.

The prediction is obtained using:

```python
prediction = np.argmax(output)
```

Softmax makes the output easier to interpret as a probability distribution, although these values are not necessarily well-calibrated probabilities.

The following chart illustrates how one softmax output changes when its logit increases, assuming all nine other logits remain zero:

```mermaid
xychart-beta
    title "Softmax output probability"
    x-axis "Selected logit" [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6]
    y-axis "Probability" 0 --> 1
    line [0.0003, 0.0007, 0.002, 0.0055, 0.0148, 0.0393, 0.1, 0.2319, 0.4509, 0.6906, 0.8585, 0.9428, 0.9782]
```

This demonstrates how a higher logit increases the corresponding output probability while the other outputs collectively receive a smaller share.

## Putting the forward pass together

The complete forward pass can now be understood as a sequence of transformations.

```mermaid
flowchart TD
    A["784 normalized pixel values"] --> B["Weighted sum: xW + b"]
    B --> C["ReLU"]
    C --> D["Hidden layer 1: 10 activations"]
    D --> E["Weighted sum: aW + b"]
    E --> F["ReLU"]
    F --> G["Hidden layer 2: 10 activations"]
    G --> H["Weighted sum: aW + b"]
    H --> I["Softmax"]
    I --> J["10 output probabilities"]
    J --> K["Select highest probability"]
    K --> L["Predicted digit"]

    style A fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    style I fill:#fef3c7,stroke:#d97706,color:#78350f
    style L fill:#dcfce7,stroke:#16a34a,color:#14532d
```

The network therefore transforms 784 input values into ten output probabilities through a series of weighted transformations and nonlinear activations.

The important part is that the weights are not predefined. They are learned during training.

## Training with stochastic gradient descent

A neural network becomes useful when its predictions improve through training.

The objective is to adjust the weights and biases so that the network produces outputs closer to the correct labels.

This is accomplished using gradient descent.

### Calculating the loss

The implementation uses mean squared error (MSE) to measure the difference between the predicted output and the expected one-hot vector.

For ten output neurons, the loss for one example is:

$$
L = \frac{1}{10}
\sum_{i=1}^{10}(p_i-y_i)^2
$$

Where:

- $p_i$ is the predicted output.
- $y_i$ is the expected output.
- $L$ is the resulting loss.

A smaller loss means that the predicted output is closer to the expected target.

The network uses this value to determine how its parameters should change.

### Backpropagation

Forward propagation calculates the prediction. Backpropagation works in the opposite direction.

It determines how much each weight and bias contributed to the prediction error.

Starting at the output layer, the algorithm calculates gradients and propagates them backwards through the hidden layers.

For a weight matrix $W$, the gradient describes how the loss changes when the corresponding weight changes:

$$
\frac{\partial L}{\partial W}
$$

The chain rule allows these derivatives to be calculated layer by layer.

For a layer with a ReLU activation, the gradient is multiplied by the derivative of ReLU. This means that neurons with negative pre-activation values block the gradient, while positive values allow it to pass through.

The process can be illustrated as follows:

```mermaid
flowchart TD
    A["Input image"] --> B["Forward propagation"]
    B --> C["Predicted probabilities"]
    C --> D["Calculate MSE loss"]
    D --> E["Calculate output gradients"]
    E --> F["Backpropagate through hidden layer 2"]
    F --> G["Backpropagate through hidden layer 1"]
    G --> H["Collect weight and bias gradients"]
    H --> I["Update parameters"]
    I --> B

    style D fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
    style I fill:#dcfce7,stroke:#16a34a,color:#14532d
```

The result is a collection of gradients for all trainable parameters.

One important mathematical detail concerns the softmax derivative. Its full Jacobian is:

$$
\frac{\partial p_i}{\partial z_j} = p_i(\delta_{ij}-p_j)
$$

Where $\delta_{ij}$ is 1 when the indices are equal and 0 otherwise.

This means that the outputs are coupled: changing one logit affects all the softmax probabilities.

The simpler expression:

$$
p_i(1-p_i)
$$

only represents the diagonal terms of the softmax Jacobian. It is also the familiar derivative of the sigmoid function.

This distinction becomes important when implementing backpropagation manually, because using a sigmoid-style derivative as if it were the complete softmax derivative produces an incorrect gradient.

### Updating the weights

Once the gradients have been calculated, gradient descent updates the parameters.

The standard gradient descent update is:

$$
W_{\text{new}} =
W_{\text{old}} -
\eta \frac{\partial L}{\partial W}
$$

Here, $\eta$ represents the learning rate.

A learning rate controls the size of each update. If it is too large, training can become unstable. If it is too small, learning can take a long time.

### Mini-batch training

Rather than calculating an update from the entire dataset, the implementation samples a smaller number of training examples.

The gradients from these examples are accumulated and averaged before applying an update.

The relevant training loop looks like this:

```python
for (x, y) in random.sample(train_v, SAMPLE_SIZE):
    layers, output = forward_prop(x)

    for (i, gradient) in enumerate(backward_prop(layers, output, y)):
        gradients[i] += gradient

for (i, gradient) in enumerate(gradients):
    controls[i] += (LEARNING_RATE / SAMPLE_SIZE) * gradient
```

This is a form of mini-batch stochastic gradient descent.

The gradients are accumulated across the sampled examples and divided by the batch size. The implementation adds the resulting update direction to the parameters, meaning the sign convention is handled by the gradient calculation itself.

Repeating this process allows the network to gradually adjust its parameters and improve its predictions.

## Visualizing the learning process

A matplotlib window displays test images alongside the network's predictions while training takes place.

This is useful because accuracy alone does not explain what the network is learning.

Looking at individual predictions makes it possible to see which digits are recognized correctly and where the classifier struggles.

For example, handwritten 4s and 9s can sometimes look similar, depending on how they were written. A prediction display makes these mistakes easier to identify.

The reported accuracy reaches approximately 96%.

However, there is an important issue with how the evaluation dataset is constructed.

## Checking what the accuracy actually means

You may think 96% settles the question, but that number needs a closer look.

The validation dataset is currently created from the same data used for training:

```python
train_v = list(zip(train_x, train_y))
test_v = list(zip(train_x, train_y))
```

Both variables reference the same underlying examples.

This means that the reported accuracy does not measure how well the classifier performs on genuinely unseen data.

A neural network can become very good at recognizing examples it has already encountered during training. That does not necessarily mean it will perform equally well on new handwriting.

A proper evaluation requires separating the datasets:

- Training set: used to update the network's parameters.
- Validation set: used to monitor performance and make model decisions.
- Test set: used for the final evaluation on unseen examples.

The test dataset should remain separate from the training process.

There is another implementation detail worth mentioning: the softmax derivative currently uses the expression `s * (1 - s)`. As discussed earlier, this is the diagonal component of the softmax Jacobian, not its complete derivative. Correcting this is important before drawing conclusions about the implementation's learning behavior.

The loss function also deserves consideration. Mean squared error can be used for classification, but categorical cross-entropy is generally a more natural choice when training a classifier with softmax outputs.

None of these issues makes the exercise useless. On the contrary, discovering them is part of the value of implementing the algorithm manually.

The project demonstrates the mechanics of a neural network, while also showing why a seemingly convincing accuracy number needs to be examined critically.

## Finishing the documentation

The project documentation follows the implementation.

The license arrives, the heading gets renamed, separators go in, the license text moves, the copyright line changes and the sections become bullet lists.

Small typos survive, which is normal for documentation that follows the code instead of leading it.

The most important outcome is that the project now documents not only how to run the classifier, but also the mathematics and reasoning behind its implementation.

## Conclusion

Implementing a neural network without a machine learning framework is a useful way to understand what happens behind the abstractions.

The project covers the fundamental building blocks:

- Weight and bias initialization.
- Forward propagation through fully connected layers.
- Nonlinear activation functions.
- Softmax-based classification.
- Mean squared error.
- Backpropagation and gradient accumulation.
- Mini-batch gradient descent.

The implementation is intentionally small, but the underlying concepts are the same ones used by much larger neural networks.

Writing these operations by hand also makes implementation mistakes easier to identify. A classifier that produces plausible predictions is not necessarily mathematically correct, and a high accuracy score is not necessarily evidence of good generalization.

That is perhaps the most useful lesson from the exercise: understanding a neural network means understanding not just what it predicts, but also how it arrives at that prediction.

## Links

- [Source code](https://github.com/lbirkert/digit-recognition)
- [Mermaid documentation: XY charts](https://mermaid.js.org/syntax/xyChart.html)
- [GitHub documentation: Creating diagrams in Markdown](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams)
