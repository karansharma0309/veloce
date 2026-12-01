import { Server } from "socket.io";

let connections = {};
let messages = {};
let timeOnline = {};

const connectToSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
      allowedHeaders: ["*"],
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    // JOIN CALL
    socket.on("join-call", (path) => {
      if (connections[path] == undefined) {
        connections[path] = [];
      }

      connections[path].push(socket.id);
      timeOnline[socket.id] = new Date();

      for (let a = 0; a < connections[path].length; a++) {
        io.to(connections[path][a]).emit(
          "user-joined",
          socket.id,
          connections[path],
        );
      }

      // PREVIOUS CHAT MESSAGES
      if (messages[path] != undefined) {
        for (let a = 0; a < messages[path].length; ++a) {
          io.to(socket.id).emit(
            "chat-messages",
            messages[path][a]["data"],
            messages[path][a]["sender"],
            messages[path][a]["socket-id-sender"],
          );
        }
      }
    });

    // SIGNAL
    socket.on("signal", (toId, message) => {
      io.to(toId).emit("signal", socket.id, message);
    });

    // CHAT MESSAGE
    socket.on("chat-message", (Data, sender) => {
      const [machingRoom, found] = Object.entries(connections).reduce(
        ([room, isfound], [roomkey, roomvalue]) => {
          if (!isfound && roomvalue.includes(socket.id)) {
            return [roomkey, true];
          }

          return [room, isfound];
        },
        ["", false],
      );

      if (found == true) {
        if (messages[machingRoom] == undefined) {
          messages[machingRoom] = [];
        }

        messages[machingRoom].push({
          sender: sender,
          data: Data,
          "socket-id-sender": socket.id,
        });

        console.log("messages", machingRoom, ":", sender, Data);

        connections[machingRoom].forEach((elem) => {
          io.to(elem).emit("chat-messages", Data, sender, socket.id);
        });
      }
    });

    // DISCONNECT
    socket.on("disconnect", () => {
      let diffTime = new Date() - timeOnline[socket.id];

      // DEEP COPY APPROACH
      let copyOfConnections = structuredClone(connections);

      for (const [room, roomvalue] of Object.entries(copyOfConnections)) {
        if (roomvalue.includes(socket.id)) {
          // NOTIFY OTHER USERS
          for (let a = 0; a < roomvalue.length; a++) {
            if (roomvalue[a] != socket.id) {
              io.to(roomvalue[a]).emit("user-left", socket.id);
            }
          }

          // REMOVE USER FROM CONNECTIONS
          connections[room] = connections[room].filter((id) => id != socket.id);

          // DELETE EMPTY ROOM
          if (connections[room].length == 0) {
            delete connections[room];
          }
        }
      }

      // REMOVE ONLINE TIME
      delete timeOnline[socket.id];

      console.log("User disconnected:", socket.id);
      console.log("Online duration:", diffTime, "ms");
    });
  });

  return io;
};

export default connectToSocket;
