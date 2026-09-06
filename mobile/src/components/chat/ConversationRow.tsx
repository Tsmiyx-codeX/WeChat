import {
  View,
  Text,
  Pressable,
  Image,
  StyleSheet,
} from "react-native";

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
        selected && styles.selected,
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
          <View style={styles.avatarFallback}>
            <Text style={styles.initials}>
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
          style={styles.name}
          numberOfLines={1}
        >
          {user.name}
        </Text>

        <Text
          style={styles.lastMessage}
          numberOfLines={1}
        >
          {user.lastMessage || "No messages yet"}
        </Text>

      </View>


      {/* Time */}
      <Text style={styles.time}>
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
    borderBottomColor: "#1E293B",
  },

  selected: {
    backgroundColor: "#1E293B",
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
    backgroundColor: "#334155",
    justifyContent: "center",
    alignItems: "center",
  },

  initials: {
    color: "white",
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
    color: "white",
    fontSize: 15,
    fontWeight: "600",
  },

  lastMessage: {
    color: "#94A3B8",
    fontSize: 13,
    marginTop: 4,
  },

  time: {
    color: "#94A3B8",
    fontSize: 12,
    marginLeft: 8,
  },

});