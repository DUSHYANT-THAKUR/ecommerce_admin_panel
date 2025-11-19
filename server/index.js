const express = require("express")
const app = express();
const Port = 9241;
const cors = require('cors')
const path = require("path");
const allowedOrigins = [
    'http://localhost:3001',
    'http://localhost:3000',
    'http://localhost:3002',
    'http://127.0.0.1:5500',
    'http://127.0.0.1:5501'
];

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true,
}));

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(require("./AdminRoute/route"))
app.use('/uploads', express.static(path.join(__dirname, "../uploads")));
app.listen(Port, () => {
    console.log(`server is running on http://localhost:${Port}`)
})