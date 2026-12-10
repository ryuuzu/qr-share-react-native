import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { Account } from "../@types/account";
import { EventPressCoords } from "../@types/EventPress";
import { useGlobalStore } from "./store";

type QRsContainerProps = {
	accounts: Account[];
	showQrMenu: () => void;
	setQrMenuLocation: (location: EventPressCoords) => void;
};

type QRDisplayContainerProps = {
	account: Account;
	showQrMenu: () => void;
	setQrMenuLocation: (location: EventPressCoords) => void;
};

const QRDisplayContainer = ({
	account,
	showQrMenu,
	setQrMenuLocation,
}: QRDisplayContainerProps) => {
	const { activeAccount, setActiveAccount, setSelectedAccount } =
		useGlobalStore();

	const isSelected = !!activeAccount && account.id === activeAccount.id;

	return (
		<Pressable
			style={({ pressed }) => [
				styles.qrContainer,
				isSelected && styles.qrContainerSelected,
				pressed && styles.qrContainerPressed,
			]}
			onPress={() => {
				activeAccount && account.id === activeAccount.id
					? setActiveAccount(null)
					: setActiveAccount(account);
			}}
			onLongPress={(e) => {
				console.log(`Settings ${account.id} as active account`);
				setSelectedAccount(account);
				setQrMenuLocation({
					x: e.nativeEvent.pageX,
					y: e.nativeEvent.pageY,
				});
				showQrMenu();
			}}
		>
			<Image
				source={`https://raw.githubusercontent.com/ryuuzu/bank-logos/refs/heads/main/${account.bankType}.png`}
				placeholder={require("../assets/main-logo.png")}
				style={styles.bankLogos}
				placeholderContentFit="contain"
				allowDownscaling
				contentFit="contain"
			/>
			<Text>{account.name}</Text>
		</Pressable>
	);
};

export const QRsContainer = ({
	accounts,
	showQrMenu,
	setQrMenuLocation,
}: QRsContainerProps) => {
	return (
		<View style={styles.qrsContainer}>
			<FlatList
				data={accounts}
				keyExtractor={(item) => item.id}
				numColumns={2}
				style={styles.qrGridList}
				contentContainerStyle={styles.qrGridContent}
				columnWrapperStyle={styles.qrGridRow}
				renderItem={({ item }) => (
					<QRDisplayContainer
						account={item}
						showQrMenu={showQrMenu}
						setQrMenuLocation={setQrMenuLocation}
					/>
				)}
			/>
		</View>
	);
};

const styles = StyleSheet.create({
	qrsContainer: {
		height: "30%",
		width: "100%",
		backgroundColor: "lightgray",
	},
	qrGridList: {
		paddingVertical: 10,
	},
	qrGridContent: {
		paddingHorizontal: 12,
		gap: 8,
	},
	qrGridRow: {
		gap: 8,
	},
	qrContainer: {
		flex: 1,
		maxWidth: "50%",
		height: 150,
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: "#fff",
		borderRadius: 18,
		borderWidth: 2,
		borderColor: "transparent",
		boxShadow: "0px 2px 6px rgba(0, 0, 0, 0.15)",
	},
	qrContainerSelected: {
		borderColor: "#5A48F5",
	},
	qrContainerPressed: {
		opacity: 0.8,
	},
	bankLogos: {
		width: 150,
		height: 80,
	},
	qrName: {
		fontSize: 20,
		fontWeight: "600",
	},
});
