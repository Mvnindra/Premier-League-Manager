const express = require('express');
const router = express.Router();
const { LeagueController } = require('../controllers/resourceControllers');
const { authenticate, adminOnly } = require('../middleware/auth');

router.get('/',    authenticate, LeagueController.getAll);
router.get('/:id', authenticate, LeagueController.getOne);
router.post('/',   authenticate, adminOnly, LeagueController.create);
router.put('/:id', authenticate, adminOnly, LeagueController.update);
router.delete('/:id', authenticate, adminOnly, LeagueController.delete);

module.exports = router;
