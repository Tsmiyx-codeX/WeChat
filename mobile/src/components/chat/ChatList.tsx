import { FlatList } from "react-native";
import { ConversationRow } from "./ConversationRow";

type User = {
  _id: string;
  fullName: string;
  email: string;
  profilePic: string;
  lastMessage?: string;
  lastMessageAt?: string;
};

type Props = {
  users: User[];
  onlineUsers: string[];
  onUserPress: (user: User) => void;
};

export default function ChatList({
  users,
  onlineUsers,
  onUserPress,
}: Props) {
  return (
    <FlatList
      data={users}
      keyExtractor={(item) => item._id}
      showsVerticalScrollIndicator={false}
      renderItem={({ item }) => (
        <ConversationRow
          user={{
            name: item.fullName,
            avatarUrl: item.profilePic,
            initials: item.fullName.charAt(0).toUpperCase(),
            isOnline: onlineUsers.includes(item._id),

            // 👇 NEW
            lastMessage: item.lastMessage,
            lastMessageAt: item.lastMessageAt,
          }}
          selected={false}
          onSelect={() => onUserPress(item)}
        />
      )}
    />
  );
}