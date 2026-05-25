const express = require('express');
const app = express();
const fs = require('fs');

app.use(express.json());
const products = JSON.parse(fs.readFileSync('./data/products.json', 'utf-8'));



app.get('/api/v1/products', (req, res) => {
    res.status(200).json({
        status: 'success',
        results: products.length,
        data: {
            products
        }
    });
});

app.get('/api/v1/products/:id', (req, res) => {
  console.log(req.params);
    const {id} = req.params;

    const singleProduct = products.find(product => product.id === Number(id));
    if (!singleProduct) {
        return res.status(404).json({
            status: 'fail',
            message: 'Product not found'
        });
    }
    res.status(200).json({
        status: 'success',
        data: {
          product: singleProduct
        }
    });
});

app.post('/api/v1/products', (req, res) => {
  console.log(req.body);
const body = req.body;
const newId = products[products.length - 1].id + 1;
const newProducts = {id: newId, ...body};
products.push(newProducts);
fs.writeFile('./data/products.json', JSON.stringify(products), err => {
    if (err) {
        return res.status(500).json({
            status: 'error',
            message: 'Could not save product'
        });
    }});
    res.status(201).json({
        status: 'success',
        data: {
            product: newProducts
        }
    });

});


app.patch('/api/v1/products/:id', (req, res) => {
    const { id } = req.params;
    const updates = req.body;

    if (!updates || Object.keys(updates).length === 0) {
        return res.status(400).json({
            status: 'fail',
            message: 'No update data provided'
        });
    }

    const product = products.find(p => p.id === Number(id));
    if (!product) {
        return res.status(404).json({
            status: 'fail',
            message: 'Product not found'
        });
    }

    
    Object.assign(product, updates);

    fs.writeFile('./data/products.json', JSON.stringify(products), err => {
        if (err) {
            return res.status(500).json({
                status: 'error',
                message: 'Could not save product'
            });
        }

        res.status(200).json({
            status: 'success',
            data: {
                product
            }
        });
    });
});


app.delete('/api/v1/products/:id', (req, res) => {
    const { id } = req.params;

    const index = products.findIndex(p => p.id === Number(id));
    if (index === -1) {
        return res.status(404).json({
            status: 'fail',
            message: 'Product not found'
        });
    }

    products.splice(index, 1);

    fs.writeFile('./data/products.json', JSON.stringify(products), err => {
        if (err) {
            return res.status(500).json({
                status: 'error',
                message: 'Could not delete product'
            });
        }

        // 204 No Content - deletion successful
        return res.status(204).send();
    });
});

app.listen(5000, () => {
    console.log('Server is running on port 5000');
});