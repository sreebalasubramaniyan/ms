import {Request, Response} from "express";

export const getHealth = (req: Request, res:Response): void => {
    res.status(200).json({
        status: "healthy",
        service: "task-queue-api",
        timestamp: new Date().toISOString()
    });
};