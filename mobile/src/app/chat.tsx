import {
  View,
  Text,
  TouchableOpacity,
} from "react-native";
import { useAuth } from "@clerk/expo";
import { useClerkAxios } from "../lib/clerkAxios";
import { useEffect, useState } from "react";
import { router } from "expo-router";
import socket from "../lib/socket";

import ChatList from "../components/chat/ChatList";
import UserList from "../components/chat/UserList";
import SearchBar from "../components/chat/SearchBar";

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
  const [chats, setChats] = useState<User[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);

  const [activeTab, setActiveTab] =
    useState<"chats" | "users">("chats");

  const [search, setSearch] = useState("");

  // Get all users
  useEffect(() => {
    if (!isSignedIn) return;

    axios
      .get("/messages/users")
      .then((res) => {
        setUsers(res.data);
      })
      .catch((error) => {
        console.log(
          "USERS API ERROR:",
          error.message
        );
      });
  }, [isSignedIn]);

  // Get previous chats
  useEffect(() => {
    if (!isSignedIn) return;

    axios
      .get("/messages/conversations")
      .then((res) => {
        setChats(res.data);
      })
      .catch((error) => {
        console.log(
          "CHATS API ERROR:",
          error.message
        );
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
      console.log(
        "SOCKET CONNECTED:",
        socket.id
      );
    });

    socket.on(
      "getOnlineUsers",
      (onlineUsers: string[]) => {
        console.log(
          "ONLINE USERS:",
          onlineUsers
        );

        setOnlineUsers(onlineUsers);
      }
    );

    return () => {
      socket.off("connect");
      socket.off("getOnlineUsers");
      socket.disconnect();
    };
  }, [isSignedIn, userId]);

  // Logout
  const handleLogout = async (): Promise<void> => {
    try {
      socket.disconnect();

      await signOut();

      router.replace("/");
    } catch (error) {
      console.log(
        "LOGOUT ERROR:",
        error
      );
    }
  };

  // Open conversation
  const openChat = (user: User): void => {
    const isOnline =
      onlineUsers.includes(user._id);

    router.push({
      pathname: "/conversation",
      params: {
        userId: user._id,
        name: user.fullName,
        profilePic: user.profilePic,
        isOnline: isOnline
          ? "true"
          : "false",
      },
    });
  };

  // Search users
  const filteredUsers = users.filter((user) =>
    user.fullName
      .toLowerCase()
      .includes(search.toLowerCase())
  );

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

      {/* Tabs */}

      <View
        style={{
          flexDirection: "row",
          backgroundColor: "#1E293B",
          borderRadius: 12,
          padding: 4,
          marginBottom: 15,
        }}
      >
        {/* Chats */}

        <TouchableOpacity
          onPress={() =>
            setActiveTab("chats")
          }
          style={{
            flex: 1,
            paddingVertical: 11,
            borderRadius: 9,
            backgroundColor:
              activeTab === "chats"
                ? "#334155"
                : "transparent",
          }}
        >
          <Text
            style={{
              textAlign: "center",
              color: "white",
              fontWeight: "600",
            }}
          >
            💬 Chats
          </Text>
        </TouchableOpacity>

        {/* Users */}

        <TouchableOpacity
          onPress={() =>
            setActiveTab("users")
          }
          style={{
            flex: 1,
            paddingVertical: 11,
            borderRadius: 9,
            backgroundColor:
              activeTab === "users"
                ? "#334155"
                : "transparent",
          }}
        >
          <Text
            style={{
              textAlign: "center",
              color: "white",
              fontWeight: "600",
            }}
          >
            👥 Users
          </Text>
        </TouchableOpacity>
      </View>

      {/* Search */}

      {activeTab === "users" && (
        <SearchBar
          value={search}
          onChangeText={setSearch}
        />
      )}

      {/* Content */}

      <View style={{ flex: 1 }}>
        {activeTab === "chats" ? (
          <ChatList
            users={chats}
            onlineUsers={onlineUsers}
            onUserPress={openChat}
          />
        ) : (
          <UserList
            users={filteredUsers}
            onlineUsers={onlineUsers}
            onUserPress={openChat}
          />
        )}
      </View>
    </View>
  );
}