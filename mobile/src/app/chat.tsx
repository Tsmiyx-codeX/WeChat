import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
} from "react-native";
import { useAuth } from "@clerk/expo";
import { useClerkAxios } from "../lib/clerkAxios";
import { useEffect, useState } from "react";
import { router } from "expo-router";
import socket from "../lib/socket";

type User = {
  _id: string;
  fullName: string;
  email: string;
  profilePic: string;
};

export default function Chat() {
  const { isSignedIn, userId, signOut } = useAuth();
  const axios = useClerkAxios();

  const [users, setUsers] = useState<User[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);

  // Get users
  useEffect(() => {
    if (!isSignedIn) return;

    axios
      .get("/messages/users")
      .then((res) => {
        setUsers(res.data);
      })
      .catch((error) => {
        console.log("API ERROR:", error.message);
      });
  }, [isSignedIn]);

  // Socket connection
  useEffect(() => {
    if (!isSignedIn || !userId) return;

    console.log("CONNECTING SOCKET...");

    socket.io.opts.query = {
      userId,
    };

    socket.connect();

    socket.on("connect", () => {
      console.log("SOCKET CONNECTED:", socket.id);
    });

    socket.on("getOnlineUsers", (onlineUsers) => {
      console.log("ONLINE USERS:", onlineUsers);
      setOnlineUsers(onlineUsers);
    });

    return () => {
      socket.off("connect");
      socket.off("getOnlineUsers");
      socket.disconnect();
    };
  }, [isSignedIn, userId]);

  // Logout
  const handleLogout = async () => {
    try {
      socket.disconnect();
      await signOut();
      router.replace("/");
    } catch (error) {
      console.log("LOGOUT ERROR:", error);
    }
  };

  // Open conversation
  const openChat = (user: User) => {
  const isOnline = onlineUsers.includes(user._id);

  router.push({
    pathname: "/conversation",
    params: {
      userId: user._id,
      name: user.fullName,
      profilePic: user.profilePic,
      isOnline: isOnline ? "true" : "false",
    },
  });
};
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#0F172A",
        padding: 20,
      }}
    >
      {/* Header */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 20,
        }}
      >
        <View>
          <Text
            style={{
              color: "white",
              fontSize: 28,
              fontWeight: "bold",
            }}
          >
            QuickChat 💬
          </Text>

          <Text
            style={{
              color: "#94A3B8",
              marginTop: 4,
            }}
          >
            Stay connected
          </Text>
        </View>

        {/* Logout */}
        <TouchableOpacity
          onPress={handleLogout}
          activeOpacity={0.7}
          style={{
            backgroundColor: "#DC2626",
            paddingVertical: 9,
            paddingHorizontal: 14,
            borderRadius: 10,
          }}
        >
          <Text
            style={{
              color: "white",
              fontWeight: "bold",
              fontSize: 14,
            }}
          >
            Logout
          </Text>
        </TouchableOpacity>
      </View>

      {/* Users */}
      <FlatList
        data={users}
        keyExtractor={(item) => item._id}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const isOnline = onlineUsers.includes(item._id);

          return (
            <TouchableOpacity
              onPress={() => openChat(item)}
              activeOpacity={0.7}
              style={{
                flexDirection: "row",
                alignItems: "center",
                paddingVertical: 14,
                borderBottomWidth: 1,
                borderBottomColor: "#334155",
              }}
            >
              {/* Profile picture */}
              <View style={{ position: "relative" }}>
                <Image
                  source={{ uri: item.profilePic }}
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 26,
                  }}
                />

                {/* Online status dot */}
                <View
                  style={{
                    position: "absolute",
                    bottom: 1,
                    right: 1,
                    width: 14,
                    height: 14,
                    borderRadius: 7,
                    backgroundColor: isOnline
                      ? "#22C55E"
                      : "#64748B",
                    borderWidth: 2,
                    borderColor: "#0F172A",
                  }}
                />
              </View>

              {/* User information */}
              <View
                style={{
                  marginLeft: 15,
                  flex: 1,
                }}
              >
                <Text
                  style={{
                    color: "white",
                    fontSize: 17,
                    fontWeight: "600",
                  }}
                >
                  {item.fullName}
                </Text>

                <Text
                  style={{
                    color: isOnline ? "#22C55E" : "#94A3B8",
                    marginTop: 5,
                    fontSize: 14,
                  }}
                >
                  {isOnline ? "Online" : "Offline"}
                </Text>
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}