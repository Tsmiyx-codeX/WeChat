import {
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type User = {
  _id: string;
  fullName: string;
  email: string;
  profilePic: string;
};

type Props = {
  users: User[];
  onlineUsers: string[];
  onUserPress: (user: User) => void;
};

export default function UserList({
  users,
  onlineUsers,
  onUserPress,
}: Props) {
  return (
    <FlatList
      data={users}
      keyExtractor={(item) => item._id}
      showsVerticalScrollIndicator={false}
      renderItem={({ item }) => {
        const isOnline = onlineUsers.includes(item._id);

        return (
          <TouchableOpacity
            onPress={() => onUserPress(item)}
            activeOpacity={0.7}
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingVertical: 14,
              borderBottomWidth: 1,
              borderBottomColor: "#334155",
            }}
          >
            <View style={{ position: "relative" }}>
              <Image
                source={{ uri: item.profilePic }}
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 26,
                }}
              />

              <View
                style={{
                  position: "absolute",
                  bottom: 1,
                  right: 1,
                  width: 14,
                  height: 14,
                  borderRadius: 7,
                  backgroundColor: isOnline ? "#22C55E" : "#64748B",
                  borderWidth: 2,
                  borderColor: "#0F172A",
                }}
              />
            </View>

            <View style={{ marginLeft: 15, flex: 1 }}>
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
  );
}