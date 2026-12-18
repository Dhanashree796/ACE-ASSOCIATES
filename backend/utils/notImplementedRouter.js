import { Router } from 'express';

export const createPlaceholderRouter = (moduleName) => {
  const router = Router();

  router.all('/', (req, res) => {
    res.status(501).json({
      status: 'not_implemented',
      module: moduleName,
      message: `${moduleName} endpoints are scheduled for upcoming phases.`,
    });
  });

  return router;
};

export default createPlaceholderRouter;
