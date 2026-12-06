---
title: "digit-recognition - Building a MNIST Classifier using Math"
date: 2024-06-29
category: "Machine learning"
summary: "A neural network digit classifier implemented from scratch with NumPy, covering forward propagation, backpropagation and gradient descent."
---

Did you know you could build your own image classifier using only math? You'd be surprised, but it is doable. Here we use only NumPy and Python's math capabilities to write a MNIST digit recognition classifier.

There is no TensorFlow, PyTorch or other machine learning framework involved. Every step, from initializing the weights to calculating gradients and updating the network, is implemented explicitly.

## Loading the dataset

We will use the MNIST dataset, which contains grayscale images of handwritten digits from 0 to 9. Each image has a resolution of 28 × 28 pixels, which gives us 784 individual pixel values.

The pixel values are integers in the [0, 255] range. Before feeding them into our network, we normalize them to the [0, 1] range. We also flatten each image into a single one-dimensional vector.

The ordering of the pixels in this vector is arbitrary, as long as we use the same ordering consistently.

```python
import numpy as np

def load_dataset(path):
    data = np.loadtxt(path, delimiter=",")

    labels = data[:, 0].astype(int)
    images = data[:, 1:].astype(np.float32)

    images /= 255.0

    # Convert labels to one-hot vectors.
    targets = np.eye(10, dtype=np.float32)[labels]

    return images, targets


train_x, train_y = load_dataset("datasets/mnist_train.csv")
test_x, test_y = load_dataset("datasets/mnist_test.csv")
```

Each image is labeled by an integer \(i\) in the [0, 9] range specifying which digit it shows.

We convert these integer labels into so-called one-hot vectors, where the element at index \(i\) is one and all other elements are zero.

For example, the digit 3 becomes:

```python
[0, 0, 0, 1, 0, 0, 0, 0, 0, 0]
```

## Splitting the dataset

Before training the network, we need to split our data into separate datasets.

There are three different purposes for doing so:

- Training set: used to update the network's parameters.
- Validation set: used to monitor performance and make decisions about the model.
- Test set: used for the final evaluation on unseen data.

The provided MNIST dataset already contains separate training and test files. We will further split the training dataset, reserving 10% for validation.

```python
rng = np.random.default_rng(42)

indices = rng.permutation(len(train_x))
split = int(len(indices) * 0.9)

train_indices = indices[:split]
val_indices = indices[split:]

x_train = train_x[train_indices]
y_train = train_y[train_indices]

x_val = train_x[val_indices]
y_val = train_y[val_indices]
```

The test dataset remains untouched during training and validation. This is important because evaluating the network on examples it has already seen does not tell us how well it generalizes to unseen data.

## Network architecture

The classifier architecture we are going to use is called a fully connected feedforward neural network.

<img src="/blog/images/network-architecture.svg" alt="Fully connected network with an input, hidden and output layer" />

Such a feedforward neural network is built with interconnected layers. Every neuron in one layer connects to every neuron in the following layer.

Information flows in one direction, from the input layer towards the output layer.

The structure we are going to use for our classifier is the following:

- Input layer: 784 neurons (same length as our pixel vector).
- First hidden layer: 10 neurons.
- Second hidden layer: 10 neurons.
- Output layer: 10 neurons (same length as our label vector).

```mermaid
flowchart LR
    A["Input<br/>784 neurons"] --> B["Hidden layer 1<br/>10 neurons"]
    B --> C["Hidden layer 2<br/>10 neurons"]
    C --> D["Output<br/>10 neurons"]

    style A fill:#fff,stroke:#000,color:#000
    style B fill:#fff,stroke:#000,color:#000
    style C fill:#fff,stroke:#000,color:#000
    style D fill:#fff,stroke:#000,color:#000
```

## Weights & biases

The network contains three trainable layers. The input layer simply provides the pixel values; it does not perform any trainable computation.

Each connection has an associated weight, and each neuron has a bias. These parameters determine how strongly information from previous neurons influences the next layer.

For a neuron with three inputs, the resulting value is calculated as follows:

$$
z=x_1w_1+x_2w_2+x_3w_3+b
$$

Here, \(x_i\) represents an input, \(w_i\) its corresponding weight, and \(b\) the bias.

For an entire layer, we can express the same calculation using matrix multiplication:

$$
z=xW+b
$$

For a layer with \(n\) input neurons and \(m\) output neurons, its weight matrix has dimensions \(n \times m\). The bias is represented by a separate vector containing one value for each output neuron.

For example, consider the connection between our input layer and the first hidden layer. We have 784 input neurons and 10 output neurons, so the weight matrix looks like this:

$$
W_1 =
\begin{bmatrix}
w_{1,1} & w_{1,2} & \cdots & w_{1,10} \\
w_{2,1} & w_{2,2} & \cdots & w_{2,10} \\
\vdots & \vdots & \ddots & \vdots \\
w_{784,1} & w_{784,2} & \cdots & w_{784,10}
\end{bmatrix}
$$

Each entry represents the weight of a connection between an input neuron and an output neuron.

Multiplying our input vector by this matrix calculates the weighted sums for all 10 output neurons simultaneously. We then add the bias vector, which contains one bias value for each output neuron.

Consequently, the complete network has three weight matrices:

| Layer | Weight dimensions | Bias dimensions |
|---|---:|---:|
| Input → Hidden 1 | 784 × 10 | 10 |
| Hidden 1 → Hidden 2 | 10 × 10 | 10 |
| Hidden 2 → Output | 10 × 10 | 10 |

The network therefore contains 8,060 trainable parameters.

## Understanding forward propagation

Forward propagation is the process of passing an image through the network to obtain a prediction.

Each layer takes the values from the previous layer, calculates a weighted sum, and adds a bias.

For our network, the calculations become:

$$
z_1=xW_1+b_1
$$

$$
z_2=a_1W_2+b_2
$$

$$
z_3=a_2W_3+b_3
$$

Here, \(a_1\) and \(a_2\) represent the output values of the two hidden layers, which are passed on to the next layer.

We will see how these values are calculated in the next section.

## Activation functions

So far, we have only calculated linear combinations of our inputs.

But why is that a problem?

Let's look at a very small feedforward neural network with one input neuron, one hidden neuron, and one output neuron.

Without any additional operations between the layers, the network would perform the following calculations:

$$
z_1=xw_1+b_1
$$

$$
z_2=z_1w_2+b_2
$$

By substituting the first equation into the second, we get:

$$
z_2=(xw_1+b_1)w_2+b_2
$$

Expanding the equation gives us:

$$
z_2=xw_1w_2+b_1w_2+b_2
$$

We can simplify this further by combining the weights and biases:

$$
z_2=xw'+b'
$$

As you can see, despite having two layers, the network is still just a simple linear function!

Let's plot an example of such a function:

```mermaid
xychart-beta
    title "A linear function"
    x-axis [-4, -3, -2, -1, 0, 1, 2, 3, 4]
    y-axis "Output" -8 --> 10
    line [-7, -5, -3, -1, 1, 3, 5, 7, 9]
```

A linear function is pretty boring. No matter how many layers we stack together, without introducing something else, the network will always behave like a single linear transformation.

This severely limits what the network can learn. Many interesting relationships in real-world data are nonlinear, meaning they cannot be represented by a simple straight line.

So, how do we solve this problem?

We need to introduce nonlinearities between our layers. These nonlinear operations allow the network to learn much more complex relationships between its inputs.

Let's return to our small 1–1–1 network and introduce a nonlinearity after the hidden neuron.

For simplicity, assume that all weights are 1 and all biases are 0. The calculations now become:

$$
a_1=\operatorname{ReLU}(x)
$$

$$
z_2=a_1
$$

Combining both equations gives us:

$$
z_2=\operatorname{ReLU}(x)
$$

Unlike before, the resulting function is no longer a single straight line. Instead, it consists of two linear segments:

```mermaid
xychart-beta
    title "A piecewise linear function"
    x-axis [-4, -3, -2, -1, 0, 1, 2, 3, 4]
    y-axis "Output" 0 --> 4
    line [0, 0, 0, 0, 0, 1, 2, 3, 4]
```

This is an example of a piecewise linear function. By combining multiple neurons and layers with nonlinear operations, a neural network can construct increasingly complex functions.

Let's look at the nonlinear operations we are going to use in our classifier.

### ReLU activation

The hidden layers use the Rectified Linear Unit (ReLU) activation function:

$$
\operatorname{ReLU}(x)=\max(0,x)
$$

Negative values become zero, while positive values remain unchanged.

We can implement it using NumPy:

```python
def relu(x):
    return np.maximum(x, 0)
```

The following chart illustrates the ReLU function:

```mermaid
xychart-beta
    title "ReLU activation function"
    x-axis [-4, -3, -2, -1, 0, 1, 2, 3, 4]
    y-axis "Output" 0 --> 4
    line [0, 0, 0, 0, 0, 1, 2, 3, 4]
```

ReLU is computationally inexpensive and has a particularly simple derivative:

$$
\operatorname{ReLU}'(x)=
\begin{cases}
0 & x \leq 0\\
1 & x > 0
\end{cases}
$$

In NumPy:

```python
def relu_deriv(x):
    return (x > 0).astype(np.float32)
```

The derivative tells backpropagation how much a neuron's output changes when its input changes.

An important consequence is that neurons receiving negative inputs produce no activation and have a zero local derivative. Such neurons do not contribute a gradient through that ReLU operation for the current input.

### Softmax activation

The output layer uses softmax instead of ReLU.

Unlike ReLU, softmax operates on the complete vector of output values. It transforms the ten raw output values (also called logits) into values that sum to one.

Its mathematical definition is:

$$
\operatorname{softmax}(z_i)=
\frac{e^{z_i}}{\sum_{j=1}^{10}e^{z_j}}
$$

We implement it as follows:

```python
def softmax(x):
    exps = np.exp(x - np.max(x, axis=1, keepdims=True))
    return exps / np.sum(exps, axis=1, keepdims=True)
```

Subtracting the maximum logit does not change the resulting probabilities, but prevents numerical overflow when calculating exponentials.

Each output represents the normalized score associated with one digit.

For example, the output might look like this:

```python
[0.01, 0.02, 0.03, 0.82, 0.02,
 0.01, 0.02, 0.03, 0.02, 0.02]
```

The highest value is at index 3, so the network predicts the digit 3.

The prediction is obtained using:

```python
prediction = np.argmax(output)
```

Softmax makes the output easier to interpret as a probability distribution, although these values are not necessarily well-calibrated probabilities.

## Putting the forward pass together

The complete forward pass can now be understood as a sequence of transformations.

```mermaid
flowchart LR
    A["784 normalized pixel values"] --> B["Weighted sum"]
    B --> C["ReLU"]
    C --> D["Hidden layer 1"]
    D --> E["Weighted sum"]
    E --> F["ReLU"]
    F --> G["Hidden layer 2"]
    G --> H["Weighted sum"]
    H --> I["Softmax"]
    I --> J["10 output probabilities"]
    J --> K["Select highest probability"]
    K --> L["Predicted digit"]

    style A fill:#fff,stroke:#000,color:#000
    style I fill:#fff,stroke:#000,color:#000
    style L fill:#fff,stroke:#000,color:#000
```

We can implement the complete forward pass using NumPy:

```python
def forward(x, weights, biases):
    z1 = x @ weights[0] + biases[0]
    a1 = relu(z1)

    z2 = a1 @ weights[1] + biases[1]
    a2 = relu(z2)

    z3 = a2 @ weights[2] + biases[2]
    output = softmax(z3)

    cache = (z1, a1, z2, a2, output)

    return output, cache
```

The function also returns intermediate values. These will be needed later when calculating gradients during backpropagation.

## Training with stochastic gradient descent

A neural network becomes useful when its predictions improve through training.

The objective is to adjust the weights and biases so that the network produces outputs closer to the correct labels.

This is accomplished using gradient descent.

### Calculating the loss

First, we need a way to measure how far our predictions are from the expected output.

This is the purpose of a loss function.

For classification problems using softmax, categorical cross-entropy is a natural choice.

Its definition for one example is:

$$
L=-\sum_{i=1}^{10}y_i\log(p_i)
$$

Where:

- \(p_i\) is the predicted output.
- \(y_i\) is the expected one-hot value.
- \(L\) is the resulting loss.

Because our expected output is a one-hot vector, only the term corresponding to the correct digit contributes to the loss.

For example, if the correct digit is 3 and the network predicts a probability of 0.82 for that digit:

$$
L=-\log(0.82)
$$

A higher probability for the correct digit results in a smaller loss.

We can implement the loss function as follows:

```python
def cross_entropy(output, expected):
    output = np.clip(output, 1e-12, 1.0)
    return -np.mean(
        np.sum(expected * np.log(output), axis=1)
    )
```

### Backpropagation

Forward propagation calculates the prediction. Backpropagation works in the opposite direction.

It determines how much each weight and bias contributed to the prediction error.

Starting at the output layer, the algorithm calculates gradients and propagates them backwards through the hidden layers.

For a weight matrix \(W\), the gradient describes how the loss changes when the corresponding weights change:

$$
\frac{\partial L}{\partial W}
$$

The chain rule allows these derivatives to be calculated layer by layer.

#### Output layer

An important detail concerns the derivative of the softmax function.

The complete softmax Jacobian is:

$$
\frac{\partial p_i}{\partial z_j}
=
p_i(\delta_{ij}-p_j)
$$

Where \(\delta_{ij}\) is 1 when the indices are equal and 0 otherwise.

This means that the outputs are coupled: changing one logit affects all the softmax probabilities.

However, when softmax is combined with categorical cross-entropy, the derivatives simplify to:

$$
\frac{\partial L}{\partial z}=p-y
$$

This allows us to calculate the output gradients without explicitly constructing the softmax Jacobian.

#### Hidden layers

For the hidden layers, we propagate the gradients backwards using the weights of the following layer.

For a layer with a ReLU operation, the gradient is multiplied by the derivative of ReLU. This means that neurons with negative pre-activation values block the gradient, while positive values allow it to pass through.

The process can be illustrated as follows:

```mermaid
flowchart RL
    A["Predicted probabilities"] --> B["Output gradients"]
    B --> C["Output weight gradients"]
    C --> D["Backpropagate through hidden layer 2"]
    D --> E["Hidden layer 2 gradients"]
    E --> F["Backpropagate through hidden layer 1"]
    F --> G["Hidden layer 1 gradients"]
    G --> H["Collect all gradients"]

    style A fill:#fff,stroke:#000,color:#000
    style H fill:#fff,stroke:#000,color:#000
```

The complete implementation looks like this:

```python
def backward(x, y, weights, cache):
    z1, a1, z2, a2, output = cache

    m = len(x)

    # Output layer
    dz3 = (output - y) / m

    dw3 = a2.T @ dz3
    db3 = np.sum(dz3, axis=0)

    # Hidden layer 2
    da2 = dz3 @ weights[2].T
    dz2 = da2 * relu_deriv(z2)

    dw2 = a1.T @ dz2
    db2 = np.sum(dz2, axis=0)

    # Hidden layer 1
    da1 = dz2 @ weights[1].T
    dz1 = da1 * relu_deriv(z1)

    dw1 = x.T @ dz1
    db1 = np.sum(dz1, axis=0)

    return [dw1, dw2, dw3], [db1, db2, db3]
```

The function calculates the gradients for an entire batch of examples using matrix multiplication.

### Updating the weights

Once the gradients have been calculated, we can update the network's parameters.

The standard gradient descent update is:

$$
W_{\text{new}}=
W_{\text{old}}-
\eta\frac{\partial L}{\partial W}
$$

Here, \(\eta\) represents the learning rate.

A learning rate controls the size of each update. If it is too large, training can become unstable. If it is too small, learning can take a long time.

```python
def update(weights, biases, dw, db, learning_rate):
    for i in range(len(weights)):
        weights[i] -= learning_rate * dw[i]
        biases[i] -= learning_rate * db[i]
```

### Mini-batch training

Rather than calculating an update from the entire dataset, we process smaller groups of training examples called mini-batches.

The gradients from these examples are averaged before applying an update.

This is a form of mini-batch stochastic gradient descent.

```python
for start in range(0, len(indices), batch_size):
    batch_indices = indices[start:start + batch_size]

    x = x_train[batch_indices]
    y = y_train[batch_indices]

    output, cache = forward(x, weights, biases)

    dw, db = backward(x, y, weights, cache)

    update(weights, biases, dw, db, learning_rate)
```

Repeating this process allows the network to gradually adjust its parameters and improve its predictions.

## Weight initialization

The initial weights are random values sampled from a normal distribution. Their scale matters: weights that are too large or too small can make learning difficult.

The implementation follows LeCun-style fan-in scaling:

```python
def initialize_network():
    layer_sizes = [784, 10, 10, 10]

    weights = []
    biases = []

    for n_in, n_out in zip(layer_sizes[:-1], layer_sizes[1:]):
        weights.append(
            rng.normal(
                0,
                n_in ** -0.5,
                size=(n_in, n_out)
            ).astype(np.float32)
        )

        biases.append(np.zeros(n_out, dtype=np.float32))

    return weights, biases
```

The standard deviation is proportional to the inverse square root of the number of input neurons:

$$
\sigma=\frac{1}{\sqrt{n_{\text{in}}}}
$$

This helps maintain a reasonable scale for the signals as they propagate through the network.

Biases are initialized to zero.

## Putting everything together

We can now combine the individual components into a training loop.

One complete pass through the training dataset is called an epoch.

At the beginning of each epoch, we shuffle the training examples to avoid always processing them in the same order.

After each epoch, we evaluate the network using the validation dataset.

```python
def train(
    weights,
    biases,
    epochs=20,
    batch_size=64,
    learning_rate=0.02
):
    for epoch in range(epochs):
        indices = rng.permutation(len(x_train))

        for start in range(0, len(indices), batch_size):
            batch_indices = indices[start:start + batch_size]

            x = x_train[batch_indices]
            y = y_train[batch_indices]

            output, cache = forward(x, weights, biases)

            dw, db = backward(x, y, weights, cache)

            update(weights, biases, dw, db, learning_rate)

        # Evaluate on the validation dataset.
        output, _ = forward(x_val, weights, biases)

        loss = cross_entropy(output, y_val)

        accuracy = np.mean(
            np.argmax(output, axis=1) ==
            np.argmax(y_val, axis=1)
        )

        print(
            f"Epoch {epoch + 1}/{epochs} "
            f"- Loss: {loss:.4f} "
            f"- Accuracy: {accuracy:.4f}"
        )


weights, biases = initialize_network()

train(weights, biases)
```

The validation loss and accuracy give us an indication of how well the network performs on examples that were not used to update its parameters.

## Evaluating the classifier

Once training is complete, we can evaluate the network using the test dataset.

Unlike the training and validation datasets, the test dataset has not been used during the learning process or for making model decisions.

We can therefore use it to obtain a final estimate of the classifier's performance on unseen data.

```python
def evaluate(weights, biases):
    output, _ = forward(test_x, weights, biases)

    predictions = np.argmax(output, axis=1)
    expected = np.argmax(test_y, axis=1)

    accuracy = np.mean(predictions == expected)
    loss = cross_entropy(output, test_y)

    print(f"ACCURACY: {accuracy:.4f} - LOSS: {loss:.4f}")

    return predictions


predictions = evaluate(weights, biases)
```

We can also visualize individual predictions.

```python
import matplotlib.pyplot as plt

def visualize(predictions):
    indices = rng.choice(len(test_x), size=16, replace=False)

    _, ax = plt.subplots(nrows=4, ncols=4)

    for i, index in enumerate(indices):
        image = test_x[index].reshape(28, 28)

        expected = np.argmax(test_y[index])
        predicted = predictions[index]

        ax.ravel()[i].imshow(image, cmap="Greys")

        ax.ravel()[i].set_title(
            f"Expected: {expected} | Predicted: {predicted}"
        )

        ax.ravel()[i].set_axis_off()

    plt.tight_layout()
    plt.show()


visualize(predictions)
```

This is useful because accuracy alone does not explain what the network is learning.

Looking at individual predictions makes it possible to see which digits are recognized correctly and where the classifier struggles.

For example, handwritten 4s and 9s can sometimes look similar, depending on how they were written.

## Conclusion

Implementing a neural network without a machine learning framework is a useful way to understand what happens behind the abstractions.

The project covers the fundamental building blocks:

- Weight and bias initialization.
- Forward propagation through fully connected layers.
- Nonlinear activation functions.
- Softmax-based classification.
- Categorical cross-entropy.
- Backpropagation.
- Mini-batch gradient descent.
- Evaluation on unseen data.

The implementation is intentionally small, but the underlying concepts are the same ones used by much larger neural networks.

Writing these operations by hand also makes implementation mistakes easier to identify. A classifier that produces plausible predictions is not necessarily mathematically correct, and a high training accuracy is not necessarily evidence of good generalization.

That is perhaps the most useful lesson from the exercise: understanding a neural network means understanding not just what it predicts, but also how it arrives at that prediction.

## Links

- [Source code](https://github.com/lbirkert/digit-recognition)
- [MNIST database](https://en.wikipedia.org/wiki/MNIST_database)
- [NumPy documentation](https://numpy.org/doc/)
- [Mermaid documentation](https://mermaid.js.org/)
