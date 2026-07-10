require('dotenv').config({ path: __dirname + '/.env' });
const express = require('express');
const cors = require('cors');

const indexRouter = require('./routes/index');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files dari folder uploads
app.use('/uploads', express.static(__dirname + '/uploads'));

app.use('/', indexRouter);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});