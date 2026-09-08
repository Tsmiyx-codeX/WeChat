import {
  View,
  Text,
  Pressable,
  Image,
  StyleSheet,
} from "react-native";

import { useTheme } from "@/hooks/use-theme";

type User = {
  name: string;
  avatarUrl?: string;
  initials: string;
  isOnline?: boolean;
  lastMessage?: string;
  lastMessageAt?: string;
};

type Props = {
  user: User;
  selected: boolean;
  onSelect: () => void;
};

export function ConversationRow({
  user,
  selected,
  onSelect,
}: Props) {

  const theme = useTheme();

  // Format message time
  const formatTime = (date?: string) => {
    if (!date) return "";

    const messageDate = new Date(date);

    return messageDate.toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    });
  };

  return (
    <Pressable
      onPress={onSelect}
      style={[
        styles.row,
        {
          borderBottomColor: theme.backgroundSelected,
        },
        selected && {
          backgroundColor: theme.backgroundSelected,
        },
      ]}
    >

      {/* Avatar */}

      <View>
        {user.avatarUrl ? (
          <Image
            source={{ uri: user.avatarUrl }}
            style={styles.avatar}
          />
        ) : (
          <View
            style={[
              styles.avatarFallback,
              {
                backgroundColor:
                  theme.backgroundSelected,
              },
            ]}
          >
            <Text
              style={[
                styles.initials,
                {
                  color: theme.text,
                },
              ]}
            >
              {user.initials}
            </Text>
          </View>
        )}

        {user.isOnline && (
          <View style={styles.online} />
        )}
      </View>

      {/* Name + Last Message */}

      <View style={styles.content}>

        <Text
          style={[
            styles.name,
            {
              color: theme.text,
            },
          ]}
          numberOfLines={1}
        >
          {user.name}
        </Text>

        <Text
          style={[
            styles.lastMessage,
            {
              color: theme.textSecondary,
            },
          ]}
          numberOfLines={1}
        >
          {user.lastMessage || "No messages yet"}
        </Text>

      </View>

      {/* Time */}

      <Text
        style={[
          styles.time,
          {
            color: theme.textSecondary,
          },
        ]}
      >
        {formatTime(user.lastMessageAt)}
      </Text>

    </Pressable>
  );
}

const styles = StyleSheet.create({

  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },

  avatar: {
    width: 48,
    height: 48,
    borderRadius: 14,
  },

  avatarFallback: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },

  initials: {
    fontSize: 15,
    fontWeight: "600",
  },

  online: {
    position: "absolute",
    right: -1,
    bottom: -1,
    width: 13,
    height: 13,
    borderRadius: 7,
    backgroundColor: "#22C55E",
    borderWidth: 2,
    borderColor: "#0F172A",
  },

  content: {
    flex: 1,
    marginLeft: 12,
  },

  name: {
    fontSize: 15,
    fontWeight: "600",
  },

  lastMessage: {
    fontSize: 13,
    marginTop: 4,
  },

  time: {
    fontSize: 12,
    marginLeft: 8,
  },

});