const express = require('express');
const router = express.Router();
const {
  createRoom,
  getMyRooms,
  getRoomById,
  getPublicRoomById,
  updateRoom,
  saveSnapshot,
  deleteRoom,
  endSession,
} = require('../controllers/roomController');
const { protect } = require('../middleware/authMiddleware');

// Public room info for guest candidate join (no mandatory login)
router.get('/:roomId/public', getPublicRoomById);

// Remaining room endpoints require login
router.use(protect);

router.post('/', createRoom);
router.get('/', getMyRooms);
router.get('/:roomId', getRoomById);
router.patch('/:roomId', updateRoom);
router.post('/:roomId/snapshots', saveSnapshot);
router.post('/:roomId/end', endSession);
router.delete('/:roomId', deleteRoom);

module.exports = router;
