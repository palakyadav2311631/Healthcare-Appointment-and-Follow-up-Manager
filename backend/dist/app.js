"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const env_1 = __importDefault(require("./config/env"));
const db_1 = __importDefault(require("./config/db"));
const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
const doctorRoutes_1 = __importDefault(require("./routes/doctorRoutes"));
const appointmentRoutes_1 = __importDefault(require("./routes/appointmentRoutes"));
const adminRoutes_1 = __importDefault(require("./routes/adminRoutes"));
const scheduler_1 = require("./jobs/scheduler");
const app = (0, express_1.default)();
app.use((0, cors_1.default)({
    origin: env_1.default.FRONTEND_URL,
    credentials: true,
}));
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true }));
app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
app.use('/api/auth', authRoutes_1.default);
app.use('/api/doctors', doctorRoutes_1.default);
app.use('/api/appointments', appointmentRoutes_1.default);
app.use('/api/admin', adminRoutes_1.default);
app.use((_req, res) => {
    res.status(404).json({ message: 'Route not found' });
});
app.use((err, _req, res, _next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ message: 'Internal server error', error: env_1.default.NODE_ENV === 'development' ? err.message : undefined });
});
async function start() {
    await (0, db_1.default)();
    (0, scheduler_1.startBackgroundJobs)();
    app.listen(env_1.default.PORT, () => {
        console.log(`Server running on port ${env_1.default.PORT} in ${env_1.default.NODE_ENV} mode`);
    });
}
start().catch(console.error);
exports.default = app;
//# sourceMappingURL=app.js.map