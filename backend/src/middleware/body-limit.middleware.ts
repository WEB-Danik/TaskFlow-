import {bodyLimit} from "hono/body-limit";

const bodyLimitMiddleware = bodyLimit({
    maxSize: 1 * 1024 * 1024,

    onError: (c) => {
        return c.json({
                success: false,
                error: {
                    message: "Request body is too large",
                },
            },
            413,)
    }
})

export default bodyLimitMiddleware;