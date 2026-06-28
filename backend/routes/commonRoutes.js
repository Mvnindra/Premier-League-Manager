const express = require('express');
const { ManagerController, StadiumController, RefereeController } = require('../controllers/resourceControllers');
const { authenticate, adminOnly } = require('../middleware/auth');

function buildRouter(Controller) {
  const router = express.Router();
  router.get('/',       authenticate, Controller.getAll);
  router.get('/:id',    authenticate, Controller.getOne);
  router.post('/',      authenticate, adminOnly, Controller.create);
  router.put('/:id',    authenticate, adminOnly, Controller.update);
  router.delete('/:id', authenticate, adminOnly, Controller.delete);
  return router;
}

module.exports = {
  managerRouter:  buildRouter(ManagerController),
  stadiumRouter:  buildRouter(StadiumController),
  refereeRouter:  buildRouter(RefereeController)
};
