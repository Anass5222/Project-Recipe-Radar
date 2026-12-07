import cron from "node-cron";
import PantryItem from "../models/pantryItem";
import Notification from "../models/notification";

export const checkExpiryNotifications = async (): Promise<void> => {
    try {
        const now = new Date();

        // Start of today (UTC)
        const startDate = new Date(Date.UTC(
            now.getUTCFullYear(),
            now.getUTCMonth(),
            now.getUTCDate()
        ));

        // End of the third day from today
        const endDate = new Date(startDate);
        endDate.setUTCDate(endDate.getUTCDate() + 3);
        endDate.setUTCHours(23, 59, 59, 999);

        const items = await PantryItem.find({
            expiryDate: {
                $gte: startDate,
                $lte: endDate
            }
        });

        for (const item of items) {
            const expiryDate = item.expiryDate;

            if (!expiryDate) continue;

            // Avoid sending the same notification twice
            const claimedItem = await PantryItem.findOneAndUpdate(
                {
                    _id: item._id,
                    expiryDate,
                    expiryNotificationSentFor: { $ne: expiryDate }
                },
                {
                    $set: {
                        expiryNotificationSentFor: expiryDate
                    }
                },
                { new: true }
            );

            if (!claimedItem) continue;

            try {
                const formattedDate = expiryDate.toLocaleDateString(
                    "en-GB",
                    { timeZone: "Africa/Casablanca" }
                );

                await Notification.create({
                    title: "Food Expiry Alert",
                    message: `${item.name} will expire on ${formattedDate}.`,
                    type: "expiry",
                    userId: item.userId
                });

                console.log(`Expiry notification created for ${item.name}`);

            } catch (error) {
                // Allow retry if notification creation fails
                await PantryItem.updateOne(
                    {
                        _id: item._id,
                        expiryNotificationSentFor: expiryDate
                    },
                    {
                        $set: {
                            expiryNotificationSentFor:
                                item.expiryNotificationSentFor ?? null
                        }
                    }
                );

                console.error(
                    `Failed to create notification for ${item.name}:`,
                    error
                );
            }
        }

        console.log("Expiry notification check completed.");

    } catch (error) {
        console.error("Expiry notification service error:", error);
    }
};

// Run every day at 08:00 Morocco time
export const startExpiryNotificationScheduler = (): void => {
    cron.schedule(
        "0 8 * * *",
        async () => {
            await checkExpiryNotifications();
        },
        {
            timezone: "Africa/Casablanca"
        }
    );

    console.log("Expiry notification scheduler started.");
};
