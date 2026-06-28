const express = require('express');
const router = express.Router();
const PlayerController = require('../controllers/playerController');
const { authenticate, adminOnly } = require('../middleware/auth');
const { uploadPhoto } = require('../middleware/upload');

router.get('/',    authenticate, PlayerController.getAll);
router.get('/:id', authenticate, PlayerController.getOne);

// Uses register_player procedure
router.post('/', authenticate, adminOnly, PlayerController.register);

router.put('/:id', authenticate, adminOnly, PlayerController.update);
router.delete('/:id', authenticate, adminOnly, PlayerController.delete);

// Uses transfer_player procedure
router.post('/:id/transfer', authenticate, adminOnly, PlayerController.transfer);

// Photo upload
router.post('/:id/photo', authenticate, adminOnly, (req, res, next) => {
  uploadPhoto(req, res, (err) => {
    if (err) return next(err);
    next();
  });
}, PlayerController.uploadPhoto);

module.exports = router;
