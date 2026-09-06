import { View, Text, Pressable, Image, StyleSheet } from "react-native";

type User = {
  name: string;
  avatarUrl?: string;
  initials: string;
  isOnline?: boolean;
};

type Props = {
  user: User;
  selected: boolean;
  onSelect: () => void;
};

export function ConversationRow({ user, selected, onSelect }: Props) {
  return (
    <Pressable
      onPress={onSelect}
      style={[
        styles.row,
        selected && styles.selected,
      ]}
    >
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

        {user.isOnline && <View style={styles.online} />}
      </View>

      <Text style={styles.name} numberOfLines={1}>
        {user.name}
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

  name: {
    flex: 1,
    color: "white",
    fontSize: 15,
    fontWeight: "600",
    marginLeft: 12,
  },
});