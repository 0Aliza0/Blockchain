const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;
//static frontend files
app.use(express.static(path.join(__dirname,'src')));
//expose hardhat artifacts
app.use(
    '/artifacts',
    express.static(
        path.join(__dirname ,'../contract/artifacts/contracts')));
// main route
app.get('/',(req,res) => {
    res.sendFile(path.join(__dirname,'src','index.html'));
});
app.listen(PORT,() => {
    console.log('DApp running on http://localhost:3000');
});