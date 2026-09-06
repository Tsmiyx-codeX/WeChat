import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  Image,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from "react-native";

import { useLocalSearchParams, router } from "expo-router";
import { useClerkAxios } from "../lib/clerkAxios";
import { useAuth } from "@clerk/expo";
import { useEffect, useState } from "react";
import * as ImagePicker from "expo-image-picker";
import { VideoView, useVideoPlayer } from "expo-video";
import socket from "../lib/socket";

// =========================
// VIDEO COMPONENT
// =========================

function ChatVideo({
  videoUrl,
  fullScreen = false,
}: {
  videoUrl: string;
  fullScreen?: boolean;
}) {
  const player = useVideoPlayer(videoUrl, (player) => {
    player.loop = false;
  });

  return (
    <View
      style={{
        width: fullScreen ? "100%" : 230,
        height: fullScreen ? "100%" : 180,
        borderRadius: fullScreen ? 0 : 14,
        overflow: "hidden",
        backgroundColor: "black",
      }}
    >
      <VideoView
        player={player}
        style={{
          width: "100%",
          height: "100%",
        }}
        nativeControls
        contentFit="contain"
      />
    </View>
  );
}

export default function Conversation() {
  const {
    userId,
    name,
    profilePic,
    isOnline: initialOnline,
  } = useLocalSearchParams();

  const [isUserOnline, setIsUserOnline] = useState(
    initialOnline === "true"
  );

  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState("");
  const [sendingMedia, setSendingMedia] = useState(false);

  // =========================
  // FULL SCREEN IMAGE
  // =========================

  const [fullScreenImage, setFullScreenImage] =
    useState<string | null>(null);

  // =========================
  // FULL SCREEN VIDEO
  // =========================

  const [fullScreenVideo, setFullScreenVideo] =
    useState<string | null>(null);

  const { userId: myUserId } = useAuth();
  const axios = useClerkAxios();

  // =========================
  // GET OLD MESSAGES
  // =========================

  useEffect(() => {
    if (!userId) return;

    axios
      .get(`/messages/${userId}`)
      .then((res) => {
        console.log("OLD MESSAGES:", res.data);
        setMessages(res.data);
      })
      .catch((error) => {
        console.log(
          "MESSAGE ERROR:",
          error.response?.data || error.message
        );
      });
  }, [userId]);

  // =========================
  // SOCKET
  // =========================

  useEffect(() => {
    if (!myUserId || !userId) return;

    console.log("CONNECTING CHAT SOCKET...");

    socket.io.opts.query = {
      userId: myUserId,
    };

    socket.connect();

    // ONLINE USERS
    socket.on("getOnlineUsers", (onlineUsers) => {
      console.log("CHAT ONLINE USERS:", onlineUsers);

      setIsUserOnline(onlineUsers.includes(userId));
    });

    // TYPING
    socket.on("userTyping", ({ userId: typingUserId }) => {
      if (typingUserId === userId) {
        setIsTyping(true);
      }
    });

    // STOP TYPING
    socket.on("userStopTyping", ({ userId: typingUserId }) => {
      if (typingUserId === userId) {
        setIsTyping(false);
      }
    });

    // NEW MESSAGE
    socket.on("newMessage", (message) => {
      console.log(
        "NEW MESSAGE:",
        JSON.stringify(message, null, 2)
      );

      if (message.senderId === userId) {
        setMessages((prev) => [...prev, message]);
      }
    });

    return () => {
      socket.off("getOnlineUsers");
      socket.off("userTyping");
      socket.off("userStopTyping");
      socket.off("newMessage");

      socket.disconnect();
    };
  }, [myUserId, userId]);

  // =========================
  // TYPING
  // =========================

  const handleTyping = (value: string) => {
    setText(value);

    if (!userId) return;

    if (value.trim().length > 0) {
      socket.emit("typing", {
        receiverId: userId,
      });
    } else {
      socket.emit("stopTyping", {
        receiverId: userId,
      });
    }
  };

  // =========================
  // SEND TEXT
  // =========================

  const sendMessage = async () => {
    if (!text.trim() || !userId) return;

    try {
      const res = await axios.post(
        `/messages/send/${userId}`,
        {
          text: text.trim(),
        }
      );

      console.log(
        "TEXT RESPONSE:",
        JSON.stringify(res.data, null, 2)
      );

      setMessages((prev) => [...prev, res.data]);

      setText("");

      socket.emit("stopTyping", {
        receiverId: userId,
      });
    } catch (error: any) {
      console.log(
        "SEND ERROR:",
        error.response?.data || error.message
      );
    }
  };

  // =========================
  // PICK IMAGE / VIDEO
  // =========================

  const pickMedia = async () => {
    if (!userId) return;

    try {
      // REQUEST PERMISSION
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        console.log("MEDIA PERMISSION DENIED");
        return;
      }

      // OPEN GALLERY
      const result =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images", "videos"],
          allowsEditing: false,
          quality: 0.8,
        });

      if (result.canceled) {
        console.log("MEDIA PICKER CANCELLED");
        return;
      }

      const asset = result.assets[0];

      if (!asset?.uri) {
        console.log("NO MEDIA URI");
        return;
      }

      console.log("SELECTED MEDIA:", asset);

      setSendingMedia(true);

      // =========================
      // FILE INFO
      // =========================

      const isVideo = asset.type === "video";

      const fileName =
        asset.fileName ||
        `media-${Date.now()}.${
          isVideo ? "mp4" : "jpg"
        }`;

      const mimeType =
        asset.mimeType ||
        (isVideo
          ? "video/mp4"
          : "image/jpeg");

      console.log("FILE NAME:", fileName);
      console.log("MIME TYPE:", mimeType);
      console.log("PLATFORM:", Platform.OS);

      // =========================
      // FORM DATA
      // =========================

      const formData = new FormData();

      // =========================
      // WEB
      // =========================

      if (Platform.OS === "web") {
        console.log("WEB MEDIA UPLOAD");

        const response = await fetch(asset.uri);

        if (!response.ok) {
          throw new Error(
            "Could not read selected media"
          );
        }

        const blob = await response.blob();

        console.log("BLOB CREATED:", {
          size: blob.size,
          type: blob.type,
        });

        formData.append(
          "media",
          blob,
          fileName
        );
      }

      // =========================
      // ANDROID / IOS
      // =========================

      else {
        console.log("NATIVE MEDIA UPLOAD");

        formData.append(
          "media",
          {
            uri: asset.uri,
            name: fileName,
            type: mimeType,
          } as any
        );
      }

      console.log("FORM DATA CREATED");

      // =========================
      // SEND TO BACKEND
      // =========================

      const res = await axios.post(
        `/messages/send/${userId}`,
        formData
      );

      console.log(
        "MEDIA RESPONSE:",
        JSON.stringify(res.data, null, 2)
      );

      // ADD MESSAGE TO CHAT
      setMessages((prev) => [
        ...prev,
        res.data,
      ]);
    } catch (error: any) {
      console.log(
        "MEDIA SEND ERROR:",
        error.response?.data ||
          error.message
      );

      console.log(
        "FULL MEDIA ERROR:",
        error
      );
    } finally {
      setSendingMedia(false);
    }
  };

  // =========================
  // UI
  // =========================

  return (
    <KeyboardAvoidingView
      style={{
        flex: 1,
        backgroundColor: "#0F172A",
      }}
      behavior={
        Platform.OS === "ios"
          ? "padding"
          : undefined
      }
    >
      {/* ================= HEADER ================= */}

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 18,
          paddingTop: 55,
          paddingBottom: 16,
          backgroundColor: "#111827",
          borderBottomWidth: 1,
          borderBottomColor: "#1E293B",
        }}
      >
        {/* BACK */}

        <TouchableOpacity
          onPress={() => router.replace("/chat")}
          style={{
            width: 42,
            height: 42,
            borderRadius: 21,
            backgroundColor: "#1E293B",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Text
            style={{
              color: "white",
              fontSize: 25,
            }}
          >
            ‹
          </Text>
        </TouchableOpacity>

        {/* AVATAR */}

        <View style={{ marginLeft: 12 }}>
          <Image
            source={{
              uri:
                typeof profilePic === "string"
                  ? profilePic
                  : "https://via.placeholder.com/100",
            }}
            style={{
              width: 46,
              height: 46,
              borderRadius: 23,
            }}
          />

          {/* ONLINE DOT */}

          <View
            style={{
              position: "absolute",
              right: 0,
              bottom: 0,
              width: 13,
              height: 13,
              borderRadius: 7,
              backgroundColor:
                isUserOnline
                  ? "#22C55E"
                  : "#64748B",
              borderWidth: 2,
              borderColor: "#111827",
            }}
          />
        </View>

        {/* NAME */}

        <View style={{ marginLeft: 12 }}>
          <Text
            style={{
              color: "white",
              fontSize: 18,
              fontWeight: "700",
            }}
          >
            {name}
          </Text>

          <Text
            style={{
              color: isUserOnline
                ? "#22C55E"
                : "#64748B",
              fontSize: 13,
              marginTop: 2,
            }}
          >
            ●{" "}
            {isUserOnline
              ? "Online"
              : "Offline"}
          </Text>
        </View>
      </View>

      {/* ================= CHAT ================= */}

      <FlatList
        data={messages}
        keyExtractor={(item, index) =>
          item._id || index.toString()
        }
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingVertical: 20,
        }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const isMine =
            item.senderId !== userId;

          const imageUrl =
            typeof item.image === "string"
              ? item.image
              : null;

          const videoUrl =
            typeof item.video === "string"
              ? item.video
              : null;

          return (
            <View
              style={{
                alignItems: isMine
                  ? "flex-end"
                  : "flex-start",
                marginBottom: 12,
              }}
            >
              <View
                style={{
                  backgroundColor: isMine
                    ? "#2563EB"
                    : "#1E293B",

                  paddingHorizontal:
                    imageUrl || videoUrl
                      ? 6
                      : 15,

                  paddingVertical:
                    imageUrl || videoUrl
                      ? 6
                      : 11,

                  borderRadius: 18,

                  maxWidth: "78%",
                }}
              >
                {/* ================= IMAGE ================= */}

                {imageUrl && (
                  <TouchableOpacity
                    activeOpacity={0.9}
                    onPress={() =>
                      setFullScreenImage(
                        imageUrl
                      )
                    }
                  >
                    <Image
                      source={{
                        uri: imageUrl,
                      }}
                      style={{
                        width: 230,
                        height: 230,
                        borderRadius: 14,
                        backgroundColor:
                          "#334155",
                      }}
                      resizeMode="cover"
                    />
                  </TouchableOpacity>
                )}

                {/* ================= VIDEO ================= */}

                {videoUrl && (
                  <TouchableOpacity
                    activeOpacity={0.9}
                    onPress={() =>
                      setFullScreenVideo(
                        videoUrl
                      )
                    }
                  >
                    <View
                      style={{
                        width: 230,
                        height: 180,
                        borderRadius: 14,
                        backgroundColor:
                          "#334155",
                        justifyContent:
                          "center",
                        alignItems: "center",
                      }}
                    >
                      {/* PLAY ICON */}

                      <View
                        style={{
                          width: 58,
                          height: 58,
                          borderRadius: 29,
                          backgroundColor:
                            "rgba(0,0,0,0.65)",
                          justifyContent:
                            "center",
                          alignItems: "center",
                        }}
                      >
                        <Text
                          style={{
                            color: "white",
                            fontSize: 27,
                            marginLeft: 3,
                          }}
                        >
                          ▶
                        </Text>
                      </View>

                      <Text
                        style={{
                          color: "white",
                          marginTop: 10,
                          fontSize: 13,
                        }}
                      >
                        Tap to play
                      </Text>
                    </View>
                  </TouchableOpacity>
                )}

                {/* ================= TEXT ================= */}

                {item.text && (
                  <View>
                    <Text
                      style={{
                        color: "white",
                        fontSize: 16,
                        lineHeight: 22,
                        marginTop:
                          imageUrl || videoUrl
                            ? 8
                            : 0,
                      }}
                    >
                      {item.text}
                    </Text>
                  </View>
                )}

                {/* ================= TIME + TICKS ================= */}

                {item.createdAt && (
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "flex-end",
                      alignSelf: "flex-end",
                      marginTop: 5,
                    }}
                  >
                    <Text
                      style={{
                        color: isMine
                          ? "#BFDBFE"
                          : "#94A3B8",
                        fontSize: 10,
                      }}
                    >
                      {new Date(
                        item.createdAt
                      ).toLocaleTimeString(
                        [],
                        {
                          hour: "2-digit",
                          minute: "2-digit",
                        }
                      )}
                    </Text>

                    {/* TICKS ONLY FOR MY MESSAGES */}

                    {isMine && (
                      <Text
                        style={{
                          color: "#38BDF8",
                          fontSize: 11,
                          fontWeight: "700",
                          marginLeft: 5,
                          letterSpacing: -2,
                        }}
                      >
                        ✓✓
                      </Text>
                    )}
                  </View>
                )}
              </View>
            </View>
          );
        }}
      />

      {/* ================= TYPING ================= */}

      {isTyping && (
        <View
          style={{
            paddingHorizontal: 20,
            paddingBottom: 6,
          }}
        >
          <Text
            style={{
              color: "#94A3B8",
              fontSize: 13,
              fontStyle: "italic",
            }}
          >
            {name} is typing...
          </Text>
        </View>
      )}

      {/* ================= INPUT ================= */}

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 14,
          paddingVertical: 12,
          backgroundColor: "#111827",
          borderTopWidth: 1,
          borderTopColor: "#1E293B",
        }}
      >
        {/* MEDIA */}

        <TouchableOpacity
          onPress={pickMedia}
          disabled={sendingMedia}
          style={{
            width: 45,
            height: 45,
            borderRadius: 23,
            backgroundColor: "#1E293B",
            justifyContent: "center",
            alignItems: "center",
            marginRight: 8,
          }}
        >
          <Text style={{ fontSize: 21 }}>
            {sendingMedia
              ? "⏳"
              : "📎"}
          </Text>
        </TouchableOpacity>

        {/* TEXT INPUT */}

        <View
          style={{
            flex: 1,
            backgroundColor: "#1E293B",
            borderRadius: 25,
            paddingHorizontal: 17,
            minHeight: 48,
            justifyContent: "center",
          }}
        >
          <TextInput
            value={text}
            onChangeText={handleTyping}
            placeholder="Type a message..."
            placeholderTextColor="#64748B"
            style={{
              color: "white",
              fontSize: 15,
              paddingVertical: 10,
            }}
          />
        </View>

        {/* SEND */}

        <TouchableOpacity
          onPress={sendMessage}
          activeOpacity={0.7}
          style={{
            width: 48,
            height: 48,
            borderRadius: 24,
            backgroundColor: "#2563EB",
            justifyContent: "center",
            alignItems: "center",
            marginLeft: 9,
          }}
        >
          <Text
            style={{
              color: "white",
              fontSize: 21,
              fontWeight: "bold",
            }}
          >
            ➤
          </Text>
        </TouchableOpacity>
      </View>

      {/* ================= FULL SCREEN IMAGE ================= */}

      <Modal
        visible={fullScreenImage !== null}
        transparent={true}
        animationType="fade"
        onRequestClose={() =>
          setFullScreenImage(null)
        }
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.96)",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          {/* CLOSE BUTTON */}

          <TouchableOpacity
            onPress={() =>
              setFullScreenImage(null)
            }
            activeOpacity={0.8}
            style={{
              position: "absolute",
              top: 50,
              right: 20,
              width: 45,
              height: 45,
              borderRadius: 23,
              backgroundColor:
                "rgba(255,255,255,0.15)",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 10,
            }}
          >
            <Text
              style={{
                color: "white",
                fontSize: 24,
                fontWeight: "600",
              }}
            >
              ✕
            </Text>
          </TouchableOpacity>

          {/* FULL SCREEN IMAGE */}

          {fullScreenImage && (
            <Image
              source={{
                uri: fullScreenImage,
              }}
              style={{
                width: "100%",
                height: "85%",
              }}
              resizeMode="contain"
            />
          )}
        </View>
      </Modal>

      {/* ================= FULL SCREEN VIDEO ================= */}

      <Modal
        visible={fullScreenVideo !== null}
        transparent={true}
        animationType="fade"
        onRequestClose={() =>
          setFullScreenVideo(null)
        }
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "black",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          {/* CLOSE BUTTON */}

          <TouchableOpacity
            onPress={() =>
              setFullScreenVideo(null)
            }
            activeOpacity={0.8}
            style={{
              position: "absolute",
              top: 50,
              right: 20,
              width: 45,
              height: 45,
              borderRadius: 23,
              backgroundColor:
                "rgba(255,255,255,0.15)",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 20,
            }}
          >
            <Text
              style={{
                color: "white",
                fontSize: 24,
                fontWeight: "600",
              }}
            >
              ✕
            </Text>
          </TouchableOpacity>

          {/* FULL SCREEN VIDEO */}

          {fullScreenVideo && (
            <View
              style={{
                width: "100%",
                height: "100%",
              }}
            >
              <ChatVideo
                videoUrl={fullScreenVideo}
                fullScreen
              />
            </View>
          )}
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}