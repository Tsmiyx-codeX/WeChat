import {
  FlatList,
  View,
} from "react-native";

import { ConversationRow } from "./ConversationRow";
import { useTheme } from "@/hooks/use-theme";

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

  const theme = useTheme();

  return (
    <FlatList
      data={users}
      keyExtractor={(item) => item._id}
      showsVerticalScrollIndicator={false}
      style={{
        flex: 1,
        backgroundColor: theme.background,
      }}
      contentContainerStyle={{
        backgroundColor: theme.background,
        flexGrow: 1,
      }}
      renderItem={({ item }) => (
        <ConversationRow
          user={{
            name: item.fullName,
            avatarUrl: item.profilePic,
            initials: item.fullName
              .charAt(0)
              .toUpperCase(),
            isOnline: onlineUsers.includes(
              item._id
            ),
            lastMessage: item.lastMessage,
            lastMessageAt: item.lastMessageAt,
          }}
          selected={false}
          onSelect={() =>
            onUserPress(item)
          }
        />
      )}
    />
  );
}