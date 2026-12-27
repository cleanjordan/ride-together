import { useEffect } from "react";
import { FlatList, Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { Toggle } from "@/components/native";
import { ActionButton } from "@/components/rove/ActionButton";
import { RouteMark } from "@/components/rove/RouteMark";
import { RollingNumber } from "@/components/ui/RollingNumber";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import type { Job } from "@/lib/rove/data";
import { money } from "@/lib/rove/fare";
import { type ActiveJob, advanceJob, declineJob, offerJob, setOnline, todaysJobs, useRove } from "@/lib/rove/store";

function Leg({ pickup, drop }: { pickup: string; drop: string }) {
  return (
    <View className="flex-row items-center gap-item">
      <RouteMark height={52} />
      <View className="flex-1 justify-between" style={{ minHeight: 52 }}>
        <Text className="text-[17px] text-foreground" numberOfLines={1}>
          {pickup}
        </Text>
        <Text className="text-[17px] font-semibold text-foreground" numberOfLines={1}>
          {drop}
        </Text>
      </View>
    </View>
  );
}

function JobCard({ job }: { job: ActiveJob }) {
  const toast = useToast();
  const title = job.stage === "offer" ? "New request" : job.stage === "toPickup" ? `Pick up at ${job.pickup}` : `Drop off at ${job.drop}`;
  const detail =
    job.stage === "offer"
      ? `${job.minutesAway} min away, ${job.km.toFixed(1)} km trip`
      : job.stage === "toPickup"
        ? `${job.minutesAway} min to your rider`
        : `${job.km.toFixed(1)} km to go`;
  return (
    <View className="gap-inset rounded-card bg-card p-inset">
      <View className="flex-row items-start">
        <View className="flex-1">
          <Text className="text-[22px] font-bold text-foreground" style={{ letterSpacing: -0.4 }}>
            {title}
          </Text>
          <Text className="text-[15px] text-muted-foreground">{detail}</Text>
        </View>
        <Text className="ml-item text-[22px] font-bold text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
          {money(job.fare)}
        </Text>
      </View>
      <Leg pickup={job.pickup} drop={job.drop} />
      <View className="flex-row gap-item">
        {job.stage === "offer" ? <ActionButton quiet label="Decline" onPress={declineJob} className="flex-1" /> : null}
        <ActionButton
          className="flex-1"
          label={job.stage === "offer" ? "Accept" : job.stage === "toPickup" ? "Rider picked up" : "Complete trip"}
          onPress={() => {
            if (job.stage === "onTrip") {
              success();
              toast.show({ message: `${money(job.fare)} added to today` });
            }
            advanceJob();
          }}
        />
      </View>
    </View>
  );
}

function JobRow({ job, last }: { job: Job; last: boolean }) {
  const time = new Date(job.at).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  return (
    <View accessible accessibilityLabel={`${job.pickup} to ${job.drop}, ${time}, ${money(job.fare)}`} className="flex-row gap-item px-margin">
      <View className="pt-inset">
        <RouteMark height={40} />
      </View>
      <View className={last ? "flex-1 flex-row items-center py-item" : "flex-1 flex-row items-center border-b-hairline border-border py-item"}>
        <View className="flex-1">
          <Text className="text-[15px] text-muted-foreground" numberOfLines={1}>
            {job.pickup}
          </Text>
          <Text className="text-[17px] font-medium text-foreground" numberOfLines={1}>
            {job.drop}
          </Text>
        </View>
        <View className="ml-item items-end">
          <Text className="text-[17px] font-semibold text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
            {money(job.fare)}
          </Text>
          <Text className="text-[13px] text-muted-foreground">{time}</Text>
        </View>
      </View>
    </View>
  );
}

export default function DriveScreen() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const online = useRove((s) => s.online);
  const job = useRove((s) => s.job);
  const jobs = useRove((s) => s.jobs);
  const today = todaysJobs(jobs);
  const earned = today.reduce((sum, j) => sum + j.fare, 0);

  // The next request comes in a few seconds after going online or finishing a trip.
  useEffect(() => {
    if (!online || job) return;
    const timer = setTimeout(offerJob, 2500);
    return () => clearTimeout(timer);
  }, [online, job]);

  return (
    <FlatList
      className="flex-1 bg-background"
      data={today}
      keyExtractor={(j) => j.id}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ paddingTop: Platform.OS === "ios" ? 0 : insets.top, paddingBottom: clearance + 20 }}
      ListHeaderComponent={
        <View style={readable} className="px-margin pt-margin">
          <Text className="text-[34px] font-extrabold text-foreground" style={{ lineHeight: 41, letterSpacing: -0.8 }}>
            Drive
          </Text>
          <View className="mt-group">
            <Text className="text-[15px] text-muted-foreground">Earned today</Text>
            <RollingNumber value={earned} format={money} size={56} weight="heavy" accessibilityLabel={`${money(earned)} earned today`} />
            <Text className="text-[15px] text-muted-foreground">
              {today.length} {today.length === 1 ? "trip" : "trips"}
            </Text>
          </View>
          <View className="mt-group rounded-card bg-card px-inset py-stack">
            <Toggle
              label={online ? "You're online" : "Go online"}
              detail={online ? (job ? "On a request" : "Looking for riders nearby") : "Start receiving ride requests"}
              value={online}
              onChange={setOnline}
            />
          </View>
          {job ? (
            <View className="mt-item">
              <JobCard job={job} />
            </View>
          ) : null}
          {today.length > 0 ? <Text className="mb-stack mt-group text-[15px] font-semibold text-muted-foreground">Today's trips</Text> : null}
        </View>
      }
      renderItem={({ item, index }) => (
        <View style={readable}>
          <JobRow job={item} last={index === today.length - 1} />
        </View>
      )}
    />
  );
}
