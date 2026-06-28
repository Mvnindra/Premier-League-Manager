const express = require('express');
const router = express.Router();
const MatchController = require('../controllers/matchController');
const { authenticate, adminOnly } = require('../middleware/auth');

router.get('/',    authenticate, MatchController.getAll);
router.get('/:id', authenticate, MatchController.getOne);

// Uses schedule_match procedure
router.post('/schedule', authenticate, adminOnly, MatchController.schedule);

// Uses update_match_result procedure (also fires trg_match_result_standings)
router.put('/:id/result', authenticate, adminOnly, MatchController.updateResult);

// Cancel a scheduled match
router.put('/:id/cancel', authenticate, adminOnly, MatchController.cancel);

module.exports = router;
