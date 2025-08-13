const Soldier = require("../models/Soldier");
const Alert = require("../models/alerts");
const Command = require("../models/command");

const connectedSoldiers = {}; // soldierId => socketId

module.exports = (socket, io) => {
  console.log("🟢 New Socket Connected:", socket.id);

  // 📍 Location Update
  socket.on("send-location", async (data) => {
    const { name, status, pos, color, team } = data;

    const existing = await Soldier.findOne({ socketId: socket.id });
    const positionChanged = !existing || JSON.stringify(existing.pos) !== JSON.stringify(pos);

    if (positionChanged) {
      const updated = await Soldier.findOneAndUpdate(
        { socketId: socket.id },
        { socketId: socket.id, name, status, pos, color, team },
        { upsert: true, new: true }
      );

      connectedSoldiers[updated._id.toString()] = socket.id;

      io.emit("receive-location", {
        id: updated._id.toString(),
        name,
        status,
        pos,
        color,
        team,
      });

      console.log("📡 Emitted position update:", name, pos);
    }
  });

  // 🧠 Commander sends a command
  socket.on("send-command", async ({ targetId, message }) => {
    const newCommand = await Command.create({
      senderId: socket.id,
      targetType: targetId === "all" ? "all" : "soldier",
      targetId,
      message,
      acknowledged: false,
    });

    if (targetId === "all") {
      io.emit("receive-command", { message });
      console.log("📣 Broadcasted command to all");
    } else {
      const targetSocketId = connectedSoldiers[targetId];
      if (targetSocketId) {
        io.to(targetSocketId).emit("receive-command", { message });
        console.log(`🎯 Command sent to soldier ${targetId}`);
      } else {
        console.warn(`⚠️ Soldier ${targetId} is offline`);
      }
    }

    socket.emit("command-saved", { commandId: newCommand._id });
  });

  // 📨 Soldier joins personal room for alerts
  socket.on("joinSoldierRoom", async (soldierId) => {
    socket.join(soldierId);
    connectedSoldiers[soldierId] = socket.id;
    console.log(`🪖 Soldier ${soldierId} joined their alert room`);

    await Soldier.findOneAndUpdate({ _id: soldierId }, { socketId: socket.id }, { new: true });
  });

  // ✅ Soldier acknowledges an alert
  socket.on("acknowledgeAlert", async ({ alertId }) => {
    try {
      await Alert.findByIdAndUpdate(alertId, { status: "acknowledged" });
      console.log(`✅ Alert ${alertId} acknowledged`);
    } catch (error) {
      console.error("❌ Acknowledgement failed:", error);
    }
  });

  // ❌ On Disconnect
  socket.on("disconnect", async () => {
    console.log("🔌 Disconnected:", socket.id);
    const soldier = await Soldier.findOne({ socketId: socket.id });
    if (soldier) {
      delete connectedSoldiers[soldier._id.toString()];
      await Soldier.deleteOne({ socketId: socket.id });
      console.log(`❌ Cleaned up soldier ${soldier._id}`);
    }
  });
};
