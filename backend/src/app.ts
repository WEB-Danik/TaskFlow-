import {Hono} from "hono";
import {logger} from "hono/logger";
import {secureHeaders} from "hono/secure-headers";
import {authRouter} from "./routes/auth/auth-route.js";
import {errorHandler} from "./shared/handler/error-handler.js";
import {notFoundHandler} from "./shared/handler/not-found.js";
import corsMiddleware from "./middleware/cors.middleware.js";
import bodyLimitMiddleware from "./middleware/body-limit.middleware.js";
import rateLimitMiddleware from "./middleware/rate-limit.middleware.js";
import {userRoutes} from "./routes/user/user.routes.js";

const app = new Hono();

app.use('*', logger());
app.use('/api/*', corsMiddleware);
app.use('/api/*', secureHeaders());
app.use('/api/*', bodyLimitMiddleware);
app.use('/api/*', rateLimitMiddleware);

app.route('/api/auth', authRouter);
app.route('/api/users', userRoutes);

app.onError(errorHandler);
app.notFound(notFoundHandler);

export default app;
