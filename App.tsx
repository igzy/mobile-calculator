import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
} from 'react-native';

let BannerAd: any = null;
let BannerAdSize: any = null;
let TestIds: any = null;

// Try to import Google Mobile Ads - it may not be available in test environment
try {
  const googleMobileAds = require('react-native-google-mobile-ads');
  BannerAd = googleMobileAds.BannerAd;
  BannerAdSize = googleMobileAds.BannerAdSize;
  TestIds = googleMobileAds.TestIds;
} catch (error) {
  console.warn('Google Mobile Ads not available:', error);
}

const App = () => {
  const [display, setDisplay] = useState('0');
  const [previousValue, setPreviousValue] = useState<number | null>(null);
  const [operation, setOperation] = useState<string | null>(null);
  const [waitingForNewValue, setWaitingForNewValue] = useState(false);

  useEffect(() => {
    // Initialize Google Mobile Ads (call this only once, at the start of your app)
    const initializeAds = async () => {
      try {
        if (BannerAd && TestIds) {
          await BannerAd.setTestDeviceAsync(TestIds.DEVICE);
        }
      } catch (error) {
        console.error('Failed to initialize Google Mobile Ads:', error);
      }
    };
    initializeAds();
  }, []);

  const handleNumberPress = (num: number) => {
    if (waitingForNewValue) {
      setDisplay(String(num));
      setWaitingForNewValue(false);
    } else {
      setDisplay(display === '0' ? String(num) : display + num);
    }
  };

  const handleDecimal = () => {
    if (waitingForNewValue) {
      setDisplay('0.');
      setWaitingForNewValue(false);
    } else if (!display.includes('.')) {
      setDisplay(display + '.');
    }
  };

  const handleOperation = (op: string) => {
    const currentValue = parseFloat(display);

    if (previousValue === null) {
      setPreviousValue(currentValue);
    } else if (operation) {
      const result = calculate(previousValue, currentValue, operation);
      setDisplay(String(result));
      setPreviousValue(result);
    }

    setOperation(op);
    setWaitingForNewValue(true);
  };

  const calculate = (prev: number, current: number, op: string): number => {
    switch (op) {
      case '+':
        return prev + current;
      case '-':
        return prev - current;
      case '×':
        return prev * current;
      case '÷':
        return prev / current;
      case '%':
        return prev % current;
      default:
        return current;
    }
  };

  const handleEquals = () => {
    const currentValue = parseFloat(display);

    if (previousValue !== null && operation) {
      const result = calculate(previousValue, currentValue, operation);
      setDisplay(String(result));
      setPreviousValue(null);
      setOperation(null);
      setWaitingForNewValue(true);
    }
  };

  const handleClear = () => {
    setDisplay('0');
    setPreviousValue(null);
    setOperation(null);
    setWaitingForNewValue(false);
  };

  const handleDelete = () => {
    if (display.length > 1) {
      setDisplay(display.slice(0, -1));
    } else {
      setDisplay('0');
    }
  };

  const ButtonRow = ({ children }: { children: React.ReactNode }) => (
    <View style={styles.buttonRow}>{children}</View>
  );

  const CalcButton = ({
    onPress,
    title,
    style,
    textStyle,
  }: {
    onPress: () => void;
    title: string;
    style?: any;
    textStyle?: any;
  }) => (
    <TouchableOpacity
      style={[styles.button, style]}
      onPress={onPress}
      activeOpacity={0.7}>
      <Text style={[styles.buttonText, textStyle]}>{title}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Google AdMob Banner - Top of Screen */}
      {BannerAd && BannerAdSize && TestIds && (
        <View style={styles.adContainer}>
          <BannerAd
            unitId={TestIds.BANNER}
            size={BannerAdSize.BANNER}
            onAdLoaded={() => {
              console.log('Advert loaded');
            }}
            onAdFailedToLoad={(error) => {
              console.error('Advert failed to load: ', error);
            }}
          />
        </View>
      )}

      <View style={styles.content}>
        {/* Display */}
        <View style={styles.displayContainer}>
          <Text style={styles.displayText}>{display}</Text>
        </View>

        {/* Calculator Buttons */}
        <ScrollView style={styles.buttonsContainer}>
          {/* Row 1 */}
          <ButtonRow>
            <CalcButton
              onPress={handleClear}
              title="C"
              style={styles.functionButton}
              textStyle={styles.functionButtonText}
            />
            <CalcButton
              onPress={handleDelete}
              title="DEL"
              style={styles.functionButton}
              textStyle={styles.functionButtonText}
            />
            <CalcButton
              onPress={() => handleOperation('%')}
              title="%"
              style={styles.operationButton}
              textStyle={styles.operationButtonText}
            />
            <CalcButton
              onPress={() => handleOperation('÷')}
              title="÷"
              style={styles.operationButton}
              textStyle={styles.operationButtonText}
            />
          </ButtonRow>

          {/* Row 2 */}
          <ButtonRow>
            <CalcButton onPress={() => handleNumberPress(7)} title="7" />
            <CalcButton onPress={() => handleNumberPress(8)} title="8" />
            <CalcButton onPress={() => handleNumberPress(9)} title="9" />
            <CalcButton
              onPress={() => handleOperation('×')}
              title="×"
              style={styles.operationButton}
              textStyle={styles.operationButtonText}
            />
          </ButtonRow>

          {/* Row 3 */}
          <ButtonRow>
            <CalcButton onPress={() => handleNumberPress(4)} title="4" />
            <CalcButton onPress={() => handleNumberPress(5)} title="5" />
            <CalcButton onPress={() => handleNumberPress(6)} title="6" />
            <CalcButton
              onPress={() => handleOperation('-')}
              title="-"
              style={styles.operationButton}
              textStyle={styles.operationButtonText}
            />
          </ButtonRow>

          {/* Row 4 */}
          <ButtonRow>
            <CalcButton onPress={() => handleNumberPress(1)} title="1" />
            <CalcButton onPress={() => handleNumberPress(2)} title="2" />
            <CalcButton onPress={() => handleNumberPress(3)} title="3" />
            <CalcButton
              onPress={() => handleOperation('+')}
              title="+"
              style={styles.operationButton}
              textStyle={styles.operationButtonText}
            />
          </ButtonRow>

          {/* Row 5 */}
          <ButtonRow>
            <CalcButton
              onPress={() => handleNumberPress(0)}
              title="0"
              style={styles.zeroButton}
            />
            <CalcButton onPress={handleDecimal} title="." />
            <CalcButton
              onPress={handleEquals}
              title="="
              style={styles.equalsButton}
              textStyle={styles.equalsButtonText}
            />
          </ButtonRow>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  adContainer: {
    width: '100%',
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  content: {
    flex: 1,
    paddingHorizontal: 10,
    paddingTop: 20,
  },
  displayContainer: {
    backgroundColor: '#2d2d2d',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    justifyContent: 'flex-end',
    minHeight: 100,
    borderWidth: 1,
    borderColor: '#444',
  },
  displayText: {
    fontSize: 48,
    fontWeight: '600',
    color: '#ffffff',
    textAlign: 'right',
  },
  buttonsContainer: {
    flex: 1,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    gap: 10,
  },
  button: {
    flex: 1,
    height: 70,
    borderRadius: 12,
    backgroundColor: '#3a3a3a',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#555',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  buttonText: {
    fontSize: 28,
    fontWeight: '600',
    color: '#ffffff',
  },
  operationButton: {
    backgroundColor: '#ff9500',
    borderColor: '#ff9500',
  },
  operationButtonText: {
    color: '#ffffff',
    fontSize: 32,
  },
  functionButton: {
    backgroundColor: '#5c5c5c',
    borderColor: '#7c7c7c',
  },
  functionButtonText: {
    color: '#ffffff',
    fontSize: 20,
  },
  equalsButton: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  equalsButtonText: {
    color: '#ffffff',
    fontSize: 32,
  },
  zeroButton: {
    flex: 2,
  },
});

export default App;
