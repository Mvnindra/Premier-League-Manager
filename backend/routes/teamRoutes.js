const express = require('express');
const router = express.Router();
const { TeamController } = require('../controllers/resourceControllers');
const { authenticate, adminOnly } = require('../middleware/auth');
const { uploadLogo } = require('../middleware/upload');

router.get('/',    authenticate, TeamController.getAll);
router.get('/:id', authenticate, TeamController.getOne);
router.post('/',   authenticate, adminOnly, TeamController.create);
router.put('/:id', authenticate, adminOnly, TeamController.update);
router.delete('/:id', authenticate, adminOnly, TeamController.delete);

// File upload — multer runs before controller
router.post('/:id/logo', authenticate, adminOnly, (req, res, next) => {
  uploadLogo(req, res, (err) => {
    if (err) return next(err);
    next();
  });
}, TeamController.uploadLogo);

module.exports = router;
