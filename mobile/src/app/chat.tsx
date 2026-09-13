import {
  View,
  Text,
  TouchableOpacity,
  Image,
} from "react-native";

import {
  saveChatTheme,
  getChatTheme,
} from "../lib/chatThemeStorage";

import { registerForPushNotificationsAsync } from "../lib/notifications";

import { useAuth } from "@clerk/expo";
import { useClerkAxios } from "../lib/clerkAxios";
import { useEffect, useState } from "react";
import { router } from "expo-router";
import socket from "../lib/socket";

import ChatList from "../components/chat/ChatList";
import UserList from "../components/chat/UserList";
import SearchBar from "../components/chat/SearchBar";

import {
  useTheme,
  setThemeMode,
} from "@/hooks/use-theme";

type User = {
  _id: string;
  fullName: string;
  email: string;
  profilePic: string;
  lastMessage?: string;
  lastMessageAt?: string;
};

export default function Chat() {

  // ==========================================================
  // CLERK AUTH
  // ==========================================================

  const {
    isSignedIn,
    isLoaded,
    userId,
    signOut,
  } = useAuth();

  // Axios automatically gets the current Clerk token
  // before every API request.
  const axios = useClerkAxios();


  // ==========================================================
  // THEME
  // ==========================================================

  const { themeMode, ...theme } = useTheme();

  const toggleTheme = () => {
    setThemeMode(
      themeMode === "dark"
        ? "light"
        : "dark"
    );
  };

  const logo =
    themeMode === "dark"
      ? require("../../assets/quickchat-logo-dark.png")
      : require("../../assets/quickchat-logo-light.png");


  // ==========================================================
  // STATE
  // ==========================================================

  const [users, setUsers] =
    useState<User[]>([]);

  const [chats, setChats] =
    useState<User[]>([]);

  const [onlineUsers, setOnlineUsers] =
    useState<string[]>([]);

  const [activeTab, setActiveTab] =
    useState<"chats" | "users">("chats");

  const [search, setSearch] =
    useState("");


  // ==========================================================
  // PUSH NOTIFICATIONS
  // ==========================================================

  useEffect(() => {

    // IMPORTANT:
    // Wait until Clerk is completely loaded
    // and the user is actually signed in.

    if (!isLoaded || !isSignedIn) {
      return;
    }

    const registerNotifications =
      async () => {

        try {

          const token =
            await registerForPushNotificationsAsync();

          if (!token) {
            return;
          }

          console.log(
            "USER NOTIFICATION TOKEN:",
            token
          );

          await axios.post(
            "/messages/push-token",
            {
              pushToken: token,
            }
          );

          console.log(
            "PUSH TOKEN SAVED TO DATABASE"
          );

        } catch (error: any) {

          console.log(
            "PUSH TOKEN SAVE ERROR:",
            error?.response?.data ||
              error?.message
          );

        }
      };

    registerNotifications();

  }, [
    isLoaded,
    isSignedIn,
  ]);


  // ==========================================================
  // GET ALL USERS
  // ==========================================================

  useEffect(() => {

    // Do NOT call backend before Clerk is ready.

    if (!isLoaded || !isSignedIn) {
      return;
    }

    const loadUsers =
      async () => {

        try {

          const res =
            await axios.get(
              "/messages/users"
            );

          console.log(
            "USERS LOADED:",
            res.data.length
          );

          setUsers(res.data);

        } catch (error: any) {

          console.log(
            "USERS API ERROR:",
            error?.response?.data ||
              error?.message
          );

        }
      };

    loadUsers();

  }, [
    isLoaded,
    isSignedIn,
  ]);


  // ==========================================================
  // GET PREVIOUS CHATS
  // ==========================================================

  useEffect(() => {

    // Do NOT call backend before Clerk is ready.

    if (!isLoaded || !isSignedIn) {
      return;
    }

    const loadChats =
      async () => {

        try {

          const res =
            await axios.get(
              "/messages/conversations"
            );

          console.log(
            "CHATS LOADED:",
            res.data.length
          );

          setChats(res.data);

        } catch (error: any) {

          console.log(
            "CHATS API ERROR:",
            error?.response?.data ||
              error?.message
          );

        }
      };

    loadChats();

  }, [
    isLoaded,
    isSignedIn,
  ]);


  // ==========================================================
  // SOCKET CONNECTION
  // ==========================================================

  useEffect(() => {

    // Socket waits for Clerk + user ID.

    if (
      !isLoaded ||
      !isSignedIn ||
      !userId
    ) {
      return;
    }

    console.log(
      "CONNECTING SOCKET..."
    );

    socket.io.opts.query = {
      userId,
    };

    socket.connect();


    // ========================================================
    // SOCKET CONNECTED
    // ========================================================

    const handleConnect = () => {

      console.log(
        "SOCKET CONNECTED:",
        socket.id
      );

    };

    socket.on(
      "connect",
      handleConnect
    );


    // ========================================================
    // ONLINE USERS
    // ========================================================

    const handleOnlineUsers =
      (onlineUsers: string[]) => {

        console.log(
          "ONLINE USERS:",
          onlineUsers
        );

        setOnlineUsers(
          onlineUsers
        );

      };

    socket.on(
      "getOnlineUsers",
      handleOnlineUsers
    );


    // ========================================================
    // CLEANUP
    // ========================================================

    return () => {

      socket.off(
        "connect",
        handleConnect
      );

      socket.off(
        "getOnlineUsers",
        handleOnlineUsers
      );

      socket.disconnect();

    };

  }, [
    isLoaded,
    isSignedIn,
    userId,
  ]);


  // ==========================================================
  // LOGOUT
  // ==========================================================

  const handleLogout =
    async (): Promise<void> => {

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


  // ==========================================================
  // OPEN CONVERSATION
  // ==========================================================

  const openChat =
    (user: User): void => {

      const isOnline =
        onlineUsers.includes(
          user._id
        );

      router.push({
        pathname: "/conversation",

        params: {

          userId: user._id,

          name: user.fullName,

          profilePic:
            user.profilePic,

          isOnline:
            isOnline
              ? "true"
              : "false",

        },
      });
    };


  // ==========================================================
  // SEARCH USERS
  // ==========================================================

  const filteredUsers =
    users.filter((user) =>
      user.fullName
        .toLowerCase()
        .includes(
          search.toLowerCase()
        )
    );


  // ==========================================================
  // UI
  // ==========================================================

  return (

    <View
      style={{
        flex: 1,
        backgroundColor:
          theme.background,
        padding: 20,
      }}
    >

      {/* =====================================================
          HEADER
      ===================================================== */}

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent:
            "space-between",
          marginBottom: 20,
        }}
      >

        {/* LOGO + HEADING */}

        <View>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
            }}
          >

            <Image
              source={logo}
              style={{
                width: 75,
                height: 75,
                marginRight: -13,
              }}
              resizeMode="contain"
            />

            <Text
              style={{
                color: theme.text,
                fontSize: 28,
                fontWeight: "bold",
              }}
            >
              WeChat
            </Text>

          </View>

          <Text
            style={{
              color:
                theme.textSecondary,
              marginTop: 4,
            }}
          >
            Stay connected
          </Text>

        </View>


        {/* THEME + LOGOUT */}

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
          }}
        >

          {/* THEME BUTTON */}

          <TouchableOpacity
            onPress={toggleTheme}
            activeOpacity={0.7}
            style={{
              width: 42,
              height: 42,
              borderRadius: 10,
              backgroundColor:
                theme.backgroundElement,
              justifyContent:
                "center",
              alignItems: "center",
            }}
          >

            <Text
              style={{
                fontSize: 19,
              }}
            >
              {themeMode === "dark"
                ? "☀️"
                : "🌙"}
            </Text>

          </TouchableOpacity>


          {/* LOGOUT */}

          <TouchableOpacity
            onPress={handleLogout}
            activeOpacity={0.7}
            style={{
              backgroundColor:
                "#DC2626",
              paddingVertical: 9,
              paddingHorizontal: 14,
              borderRadius: 10,
            }}
          >

            <Text
              style={{
                color: "#FFFFFF",
                fontWeight: "bold",
                fontSize: 14,
              }}
            >
              Logout
            </Text>

          </TouchableOpacity>

        </View>

      </View>


      {/* =====================================================
          TABS
      ===================================================== */}

      <View
        style={{
          flexDirection: "row",
          backgroundColor:
            theme.backgroundElement,
          borderRadius: 12,
          padding: 4,
          marginBottom: 15,
        }}
      >

        {/* CHATS */}

        <TouchableOpacity
          onPress={() =>
            setActiveTab("chats")
          }
          activeOpacity={0.7}
          style={{
            flex: 1,
            paddingVertical: 11,
            borderRadius: 9,
            backgroundColor:
              activeTab === "chats"
                ? theme.backgroundSelected
                : "transparent",
          }}
        >

          <Text
            style={{
              textAlign: "center",
              color: theme.text,
              fontWeight: "600",
            }}
          >
            💬 Chats
          </Text>

        </TouchableOpacity>


        {/* USERS */}

        <TouchableOpacity
          onPress={() =>
            setActiveTab("users")
          }
          activeOpacity={0.7}
          style={{
            flex: 1,
            paddingVertical: 11,
            borderRadius: 9,
            backgroundColor:
              activeTab === "users"
                ? theme.backgroundSelected
                : "transparent",
          }}
        >

          <Text
            style={{
              textAlign: "center",
              color: theme.text,
              fontWeight: "600",
            }}
          >
            👥 Users
          </Text>

        </TouchableOpacity>

      </View>


      {/* =====================================================
          SEARCH
      ===================================================== */}

      {activeTab === "users" && (

        <SearchBar
          value={search}
          onChangeText={setSearch}
        />

      )}


      {/* =====================================================
          CONTENT
      ===================================================== */}

      <View
        style={{
          flex: 1,
        }}
      >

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