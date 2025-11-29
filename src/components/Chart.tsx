import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { ChartProps } from '../types';
import { COLORS } from '../utils/colorUtils';

const screenWidth = Dimensions.get('window').width;

const Chart: React.FC<ChartProps> = ({ data, labels, color, title, yAxisSuffix = '' }) => {
  // Handle empty data
  if (data.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No data available</Text>
      </View>
    );
  }

  const chartConfig = {
    backgroundColor: '#ffffff',
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    backgroundGradientFromOpacity: 1,
    backgroundGradientToOpacity: 1,
    decimalPlaces: 2,
    color: (opacity = 1) => color,
    labelColor: (opacity = 1) => '#94a3b8',
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '0', // No dots for cleaner look
    },
    propsForBackgroundLines: {
      strokeDasharray: '5,5', // Dashed lines like reference
      stroke: '#e2e8f0',
      strokeWidth: 1,
      opacity: 0.5,
    },
    propsForLabels: {
      fontSize: 10,
      fontFamily: 'System',
    },
  };

  const chartData = {
    labels: labels.length > 10 ? labels.filter((_, i) => i % 2 === 0) : labels,
    datasets: [
      {
        data: data,
        color: (opacity = 1) => color,
        strokeWidth: 2.5,
      },
    ],
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.chartWrapper}>
        <LineChart
          data={chartData}
          width={screenWidth - 56}
          height={180}
          chartConfig={chartConfig}
          bezier
          style={styles.chart}
          yAxisSuffix={yAxisSuffix}
          withInnerLines={true}
          withOuterLines={false}
          withVerticalLines={true}
          withHorizontalLines={true}
          withDots={false}
          withShadow={false}
          withVerticalLabels={true}
          withHorizontalLabels={true}
          fromZero={false}
          segments={4}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 12,
    marginLeft: 0,
  },
  chartWrapper: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    paddingTop: 20,
    paddingBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  chart: {
    borderRadius: 0,
    marginVertical: 0,
    marginHorizontal: 0,
  },
  emptyContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  emptyText: {
    color: COLORS.TEXT_SECONDARY,
    fontSize: 13,
    fontWeight: '400',
  },
});

export default Chart;
