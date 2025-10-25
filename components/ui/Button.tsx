import { Pressable, Text, ActivityIndicator } from "react-native";

type ButtonProps = {
  onPress: () => void;
  title: string;
  variant?: "primary" | "secondary" | "danger" | "success";
  loading?: boolean;
  disabled?: boolean;
};

export default function Button({
  onPress,
  title,
  variant = "primary",
  loading = false,
  disabled = false,
}: ButtonProps) {
  const variantStyles = {
    primary: "bg-blue-600",
    secondary: "bg-gray-900",
    danger: "bg-red-600",
    success: "bg-green-600",
  };

  const disabledStyle = disabled || loading ? "opacity-50" : "active:opacity-80";

  return (
    <Pressable
      className={`${variantStyles[variant]} rounded-lg py-3 px-4 ${disabledStyle}`}
      onPress={onPress}
      disabled={disabled || loading}
    >
      {loading ? (
        <ActivityIndicator color="white" />
      ) : (
        <Text className="text-white text-center font-semibold text-base">
          {title}
        </Text>
      )}
    </Pressable>
  );
}
