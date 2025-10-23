import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Text, Card, Button, FAB, Portal, Dialog, TextInput, Chip } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { analyticsAPI, activitiesAPI, categoriesAPI } from '../utils/api';
import { formatDuration, formatTime, formatDate } from '../utils/format';

export default function DashboardScreen() {
  const [dashboardData, setDashboardData] = useState(null);
  const [currentActivity, setCurrentActivity] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showStartDialog, setShowStartDialog] = useState(false);
  const [newActivityTitle, setNewActivityTitle] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    loadData();
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const loadData = async () => {
    try {
      const [dashboardRes, currentActivityRes, categoriesRes] = await Promise.all([
        analyticsAPI.getDashboard(),
        activitiesAPI.getCurrentActivity(),
        categoriesAPI.getCategories()
      ]);
      
      setDashboardData(dashboardRes.data);
      setCurrentActivity(currentActivityRes.data.activity);
      setCategories(categoriesRes.data.categories);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const startActivity = async () => {
    if (!newActivityTitle.trim() || !selectedCategory) return;

    try {
      await activitiesAPI.createActivity({
        title: newActivityTitle.trim(),
        category_id: selectedCategory.uuid
      });
      
      setShowStartDialog(false);
      setNewActivityTitle('');
      setSelectedCategory(null);
      await loadData();
    } catch (error) {
      console.error('Failed to start activity:', error);
    }
  };

  const stopActivity = async () => {
    if (!currentActivity) return;

    try {
      await activitiesAPI.stopActivity(currentActivity.uuid, {});
      await loadData();
    } catch (error) {
      console.error('Failed to stop activity:', error);
    }
  };

  const getCurrentDuration = () => {
    if (!currentActivity) return 0;
    const startTime = new Date(currentActivity.start_time);
    return Math.floor((currentTime - startTime) / 1000);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Text variant="headlineMedium" style={styles.title}>
          Dashboard
        </Text>

        {/* Current Activity */}
        {currentActivity && (
          <Card style={styles.card}>
            <Card.Content>
              <View style={styles.currentActivityHeader}>
                <View style={styles.activeIndicator} />
                <Text variant="titleMedium">Active Activity</Text>
              </View>
              <Text variant="headlineSmall" style={styles.activityTitle}>
                {currentActivity.title}
              </Text>
              <Text variant="bodyMedium" style={styles.categoryText}>
                {currentActivity.category_name}
              </Text>
              <Text variant="displaySmall" style={styles.timer}>
                {formatDuration(getCurrentDuration())}
              </Text>
              <Button
                mode="contained"
                onPress={stopActivity}
                style={styles.stopButton}
                buttonColor="#EF4444"
              >
                Stop Activity
              </Button>
            </Card.Content>
          </Card>
        )}

        {/* Stats */}
        <View style={styles.statsContainer}>
          <Card style={[styles.statCard, { flex: 1, marginRight: 8 }]}>
            <Card.Content style={styles.statContent}>
              <Icon name="today" size={24} color="#3B82F6" />
              <Text variant="headlineSmall">{dashboardData?.today?.activities_today || 0}</Text>
              <Text variant="bodySmall">Today</Text>
            </Card.Content>
          </Card>
          
          <Card style={[styles.statCard, { flex: 1, marginLeft: 8 }]}>
            <Card.Content style={styles.statContent}>
              <Icon name="schedule" size={24} color="#10B981" />
              <Text variant="headlineSmall">
                {formatDuration(dashboardData?.today?.total_duration_today || 0)}
              </Text>
              <Text variant="bodySmall">Duration</Text>
            </Card.Content>
          </Card>
        </View>

        {/* Recent Activities */}
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              Recent Activities
            </Text>
            {dashboardData?.recent_activities?.slice(0, 5).map((activity) => (
              <View key={activity.uuid} style={styles.activityItem}>
                <View style={styles.activityInfo}>
                  <Text variant="bodyLarge">{activity.title}</Text>
                  <Text variant="bodySmall" style={styles.activityMeta}>
                    {activity.category_name} • {formatDate(activity.start_time)}
                    {activity.duration && ` • ${formatDuration(activity.duration)}`}
                  </Text>
                </View>
                {activity.is_active && <View style={styles.activeIndicator} />}
              </View>
            ))}
          </Card.Content>
        </Card>

        {/* Top Categories */}
        {dashboardData?.top_categories && dashboardData.top_categories.length > 0 && (
          <Card style={styles.card}>
            <Card.Content>
              <Text variant="titleLarge" style={styles.sectionTitle}>
                Top Categories This Week
              </Text>
              {dashboardData.top_categories.map((category) => (
                <View key={category.name} style={styles.categoryItem}>
                  <View style={styles.categoryInfo}>
                    <Text variant="bodyLarge">{category.name}</Text>
                    <Text variant="bodySmall" style={styles.categoryMeta}>
                      {category.activity_count} activities • {formatDuration(category.total_duration)}
                    </Text>
                  </View>
                </View>
              ))}
            </Card.Content>
          </Card>
        )}
      </ScrollView>

      {/* FAB */}
      {!currentActivity && (
        <FAB
          icon="play-arrow"
          style={styles.fab}
          onPress={() => setShowStartDialog(true)}
        />
      )}

      {/* Start Activity Dialog */}
      <Portal>
        <Dialog visible={showStartDialog} onDismiss={() => setShowStartDialog(false)}>
          <Dialog.Title>Start New Activity</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Activity Title"
              value={newActivityTitle}
              onChangeText={setNewActivityTitle}
              mode="outlined"
              style={styles.dialogInput}
            />
            
            <Text variant="bodyMedium" style={styles.categoryLabel}>
              Select Category:
            </Text>
            <View style={styles.categoryChips}>
              {categories.map((category) => (
                <Chip
                  key={category.uuid}
                  selected={selectedCategory?.uuid === category.uuid}
                  onPress={() => setSelectedCategory(category)}
                  style={styles.categoryChip}
                >
                  {category.name}
                </Chip>
              ))}
            </View>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowStartDialog(false)}>Cancel</Button>
            <Button
              onPress={startActivity}
              disabled={!newActivityTitle.trim() || !selectedCategory}
            >
              Start
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    marginBottom: 16,
    fontWeight: 'bold',
  },
  card: {
    marginBottom: 16,
    elevation: 2,
  },
  currentActivityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  activeIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
    marginRight: 8,
  },
  activityTitle: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  categoryText: {
    color: '#666',
    marginBottom: 16,
  },
  timer: {
    fontFamily: 'monospace',
    textAlign: 'center',
    marginBottom: 16,
    color: '#3B82F6',
  },
  stopButton: {
    marginTop: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  statCard: {
    elevation: 2,
  },
  statContent: {
    alignItems: 'center',
  },
  sectionTitle: {
    marginBottom: 16,
    fontWeight: 'bold',
  },
  activityItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  activityInfo: {
    flex: 1,
  },
  activityMeta: {
    color: '#666',
    marginTop: 2,
  },
  categoryItem: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  categoryInfo: {
    flex: 1,
  },
  categoryMeta: {
    color: '#666',
    marginTop: 2,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#3B82F6',
  },
  dialogInput: {
    marginBottom: 16,
  },
  categoryLabel: {
    marginBottom: 8,
    fontWeight: 'bold',
  },
  categoryChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    marginBottom: 8,
  },
});
