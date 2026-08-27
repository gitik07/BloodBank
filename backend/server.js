require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth',     require('./routes/auth'));
app.use('/api/admin',    require('./routes/admin'));
app.use('/api/staff',    require('./routes/staff'));
app.use('/api/hospital', require('./routes/hospital'));
app.use('/api/donor',    require('./routes/donor'));

app.get('/api/health', (_, res) => res.json({ status: 'ok', version: '2.0' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🩸 Blood Bank v2 running on http://localhost:${PORT}`));
