import User from "../models/User.model.js";
import Message from "../models/message.model.js";
import {
  hasImageKitConfig,
  uploadChatMedia
} from "../lib/imagekit.js";
import {
  getReceiverSocketId,
  io
} from "../lib/socket.js";


// ===============================
// GET ALL USERS
// ===============================
export async function getUsersForSidebar(req, res) {
  try {
    const loggedInUserId = req.user._id;

    const filteredUsers = await User.find({
      _id: { $ne: loggedInUserId }
    });

    res.status(200).json(filteredUsers);

  } catch (error) {
    console.error(
      "Error in getUsersForSidebar:",
      error.message
    );

    res.status(500).json({
      message: "Internal server error"
    });
  }
}


// ===============================
// GET CONVERSATIONS
// ===============================
export async function getConversationsForSidebar(req, res) {
  try {
    const loggedInUserId = req.user._id;

    const conversations = await Message.aggregate([

      // 1. Get messages involving logged-in user
      {
        $match: {
          $or: [
            { senderId: loggedInUserId },
            { receiverId: loggedInUserId }
          ]
        }
      },

      // 2. Latest messages first
      {
        $sort: {
          createdAt: -1
        }
      },

      // 3. Keep only the latest message
      //    for each conversation
      {
        $group: {
          _id: {
            $cond: [
              { $eq: ["$senderId", loggedInUserId] },
              "$receiverId",
              "$senderId"
            ]
          },

          lastMessage: {
            $first: "$text"
          },

          lastMessageImage: {
            $first: "$image"
          },

          lastMessageVideo: {
            $first: "$video"
          },

          lastMessageAt: {
            $first: "$createdAt"
          }
        }
      },

      // 4. Latest conversation first
      {
        $sort: {
          lastMessageAt: -1
        }
      },

      // 5. Get user information
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user"
        }
      },

      // 6. Convert user array into object
      {
        $unwind: "$user"
      },

      // 7. Send user + latest message data
      {
        $project: {
          _id: "$user._id",
          fullName: "$user.fullName",
          email: "$user.email",
          profilePic: "$user.profilePic",

          lastMessage: 1,
          lastMessageImage: 1,
          lastMessageVideo: 1,
          lastMessageAt: 1
        }
      }

    ]);

    res.status(200).json(conversations);

  } catch (error) {
    console.error(
      "Error in getConversationsForSidebar:",
      error.message
    );

    res.status(500).json({
      message: "Internal server error"
    });
  }
}


// ===============================
// GET MESSAGES
// ===============================
export async function getMessages(req, res) {
  try {

    const { id: userToChatId } = req.params;
    const myId = req.user._id;

    const messages = await Message.find({
      $or: [
        {
          senderId: myId,
          receiverId: userToChatId
        },
        {
          senderId: userToChatId,
          receiverId: myId
        }
      ]
    }).sort({
      createdAt: 1
    });

    res.status(200).json(messages);

  } catch (error) {

    console.error(
      "Error in getMessages:",
      error.message
    );

    res.status(500).json({
      message: "Internal server error"
    });
  }
}


// ===============================
// SEND MESSAGE
// ===============================
export async function sendMessage(req, res) {
  try {

    const { text } = req.body;
    const { id: receiverId } = req.params;

    const senderId = req.user._id;

    let imageUrl;
    let videoUrl;

    // Media upload
    if (req.file) {

      if (!hasImageKitConfig()) {
        return res.status(500).json({
          message: "Media upload is not configured"
        });
      }

      const url = await uploadChatMedia(req.file);

      if (req.file.mimetype.startsWith("video/")) {
        videoUrl = url;
      } else {
        imageUrl = url;
      }
    }

    // Create message
    const newMessage = new Message({
      senderId,
      receiverId,
      text,
      image: imageUrl,
      video: videoUrl
    });

    await newMessage.save();

    // Send message through socket
    const receiverSocketId =
      getReceiverSocketId(receiverId);

    if (receiverSocketId) {
      io.to(receiverSocketId).emit(
        "newMessage",
        newMessage
      );
    }

    res.status(201).json(newMessage);

  } catch (error) {

    console.error(
      "Error in sendMessage:",
      error.message
    );

    res.status(500).json({
      message: "Internal server error"
    });
  }
}

// ===============================
// SAVE PUSH NOTIFICATION TOKEN
// ===============================
export async function savePushToken(req, res) {
  try {
    const { pushToken } = req.body;

    if (!pushToken) {
      return res.status(400).json({
        message: "Push token is required",
      });
    }

    const userId = req.user._id;

    await User.findByIdAndUpdate(userId, {
      pushToken,
    });

    res.status(200).json({
      message: "Push token saved successfully",
    });

  } catch (error) {
    console.error(
      "Error saving push token:",
      error.message
    );

    res.status(500).json({
      message: "Internal server error",
    });
  }
}