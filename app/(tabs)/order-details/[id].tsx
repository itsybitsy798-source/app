import React, { useState } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  Image, 
  StyleSheet,
  TouchableOpacity,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { ArrowLeft, Package, Truck, CircleCheck as CheckCircle, Clock, MapPin, CreditCard, Copy } from 'lucide-react-native';
import { useApp } from '@/context/AppContext';
import Header from '@/components/Header';
import Button from '@/components/Button';
import LoadingSpinner from '@/components/LoadingSpinner';
import { orderService, Order } from '@/services/orderService';

export default function OrderDetailsScreen() {
  const { id } = useLocalSearchParams();
  const { dispatch } = useApp();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    loadOrder();
  }, [id]);

  const loadOrder = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await orderService.getOrder(id as string);
      
      if (response.success && response.data?.order) {
        setOrder(response.data.order);
      } else {
        setError(response.message || 'Order not found');
        setOrder(null);
      }
    } catch (error) {
      console.error('Error loading order:', error);
      setError('Network error. Please check your connection.');
      setOrder(null);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock size={20} color="#F59E0B" />;
      case 'processing':
        return <Package size={20} color="#2563EB" />;
      case 'shipped':
        return <Truck size={20} color="#8B5CF6" />;
      case 'delivered':
        return <CheckCircle size={20} color="#10B981" />;
      default:
        return <Package size={20} color="#64748B" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return '#F59E0B';
      case 'processing':
        return '#2563EB';
      case 'shipped':
        return '#8B5CF6';
      case 'delivered':
        return '#10B981';
      default:
        return '#64748B';
    }
  };

  const handleCopyTracking = () => {
    if (order?.tracking?.trackingNumber) {
      Alert.alert('Copied', 'Tracking number copied to clipboard');
    }
  };

  const handleReorder = () => {
    if (!order) return;

    order.items.forEach(item => {
      let actualProductId;
      let imageUrl;
      let productName;
      let brandName;

      if (typeof item.productId === 'object' && item.productId !== null) {
        const productInfo = item.productId as any;
        actualProductId = productInfo.id || productInfo._id;
        imageUrl = productInfo.image;
        productName = productInfo.name;
        brandName = productInfo.brand;
      } else {
        actualProductId = item.productId;
        imageUrl = item.image;
        productName = item.name;
        brandName = item.brand;
      }

      const product = {
        _id: actualProductId || '',
        id: actualProductId || '',
        name: productName || 'Unknown Product',
        price: item.price || 0,
        image: imageUrl || 'https://images.pexels.com/photos/404280/pexels-photo-404280.jpeg?auto=compress&cs=tinysrgb&w=400',
        brand: brandName || 'Unknown',
        category: 'Electronics',
        description: `${brandName || 'Unknown'} ${productName || 'Product'}`,
        rating: 4.5,
        reviews: 100,
        inStock: true,
        images: [imageUrl || 'https://images.pexels.com/photos/404280/pexels-photo-404280.jpeg?auto=compress&cs=tinysrgb&w=400'],
      };

      for (let i = 0; i < (item.quantity || 1); i++) {
        dispatch({ type: 'ADD_TO_CART', payload: product });
      }
    });

    Alert.alert(
      'Items Added to Cart',
      `${order.items.length} item${order.items.length > 1 ? 's' : ''} from this order have been added to your cart.`,
      [
        { text: 'Continue Shopping', style: 'cancel' },
        { 
          text: 'View Cart', 
          onPress: () => router.push('/(tabs)/cart')
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <Header
          title="Order Details"
          showBackButton
          onBackPress={() => router.back()}
        />
        <LoadingSpinner />
      </SafeAreaView>
    );
  }

  if (error || !order) {
    return (
      <SafeAreaView style={styles.container}>
        <Header
          title="Order Details"
          showBackButton
          onBackPress={() => router.back()}
        />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error || 'Order not found'}</Text>
          <View style={styles.errorActions}>
            <Button title="Try Again" onPress={loadOrder} variant="outline" />
            <Button title="Go Back" onPress={() => router.back()} />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header
        title="Order Details"
        showBackButton
        onBackPress={() => router.push('/orders')}
      />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Order Header */}
        <View style={styles.orderHeader}>
          <View style={styles.orderInfo}>
            <Text style={styles.orderId}>{order.orderNumber}</Text>
            <Text style={styles.orderDate}>
              {new Date(order.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor(order.status)}20` }]}>
            {getStatusIcon(order.status)}
            <Text style={[styles.statusText, { color: getStatusColor(order.status) }]}>
              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
            </Text>
          </View>
        </View>

        {/* Tracking Information */}
        {order.tracking?.trackingNumber && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Tracking Information</Text>
            <View style={styles.trackingCard}>
              <View style={styles.trackingInfo}>
                <Text style={styles.trackingLabel}>Tracking Number</Text>
                <Text style={styles.trackingNumber}>{order.tracking.trackingNumber}</Text>
              </View>
              <TouchableOpacity style={styles.copyButton} onPress={handleCopyTracking}>
                <Copy size={16} color="#2563EB" />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Shipping Address */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Shipping Address</Text>
          <View style={styles.addressCard}>
            <MapPin size={20} color="#64748B" />
            <View style={styles.addressInfo}>
              <Text style={styles.addressName}>{order.shippingAddress.name}</Text>
              <Text style={styles.addressText}>{order.shippingAddress.address}</Text>
              <Text style={styles.addressText}>
                {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}
              </Text>
              <Text style={styles.addressText}>{order.shippingAddress.country}</Text>
            </View>
          </View>
        </View>

        {/* Payment Method */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Method</Text>
          <View style={styles.paymentCard}>
            <CreditCard size={20} color="#64748B" />
            <Text style={styles.paymentText}>
              {order.paymentInfo.method.replace('_', ' ').toUpperCase()}
              {order.paymentInfo.lastFour ? ` ending in ${order.paymentInfo.lastFour}` : ''}
            </Text>
          </View>
        </View>

        {/* Order Items */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Items Ordered ({order.items.length})</Text>
          {order.items.map((item, index) => {
            let imageUrl;
            let productName;
            let brandName;
            let actualProductId;

            if (typeof item.productId === 'object' && item.productId !== null) {
              const productInfo = item.productId as any;
              actualProductId = productInfo.id || productInfo._id;
              imageUrl = productInfo.image;
              productName = productInfo.name;
              brandName = productInfo.brand;
            } else {
              actualProductId = item.productId;
              imageUrl = item.image;
              productName = item.name;
              brandName = item.brand;
            }

            const safeImageUrl = imageUrl || 'https://images.pexels.com/photos/404280/pexels-photo-404280.jpeg?auto=compress&cs=tinysrgb&w=400';
            const safeProductName = productName || 'Unknown Product';
            const safeBrandName = brandName || 'Unknown';
            const safePrice = item.price || 0;
            const safeQuantity = item.quantity || 1;
            const safeTotalPrice = item.totalPrice || (safePrice * safeQuantity);

            return (
              <View key={`${actualProductId}-${index}`} style={styles.orderItem}>
                <Image 
                  source={{ uri: safeImageUrl }} 
                  style={styles.itemImage}
                />
                <View style={styles.itemDetails}>
                  <Text style={styles.itemName} numberOfLines={2}>
                    {safeProductName}
                  </Text>
                  <Text style={styles.itemBrand}>
                    {safeBrandName}
                  </Text>
                  <View style={styles.itemPricing}>
                    <Text style={styles.itemQuantity}>Qty: {safeQuantity}</Text>
                    <Text style={styles.itemPrice}>${safePrice.toFixed(2)} each</Text>
                  </View>
                  <Text style={styles.itemTotal}>
                    Total: ${safeTotalPrice.toFixed(2)}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Order Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>${(order.pricing.subtotal || 0).toFixed(2)}</Text>
            </View>
            
            {(order.pricing.discount || 0) > 0 && (
              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, styles.discountLabel]}>
                  Discount {order.promoCode ? `(${order.promoCode})` : ''}
                </Text>
                <Text style={[styles.summaryValue, styles.discountValue]}>
                  -${(order.pricing.discount || 0).toFixed(2)}
                </Text>
              </View>
            )}
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tax</Text>
              <Text style={styles.summaryValue}>${(order.pricing.tax || 0).toFixed(2)}</Text>
            </View>
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Shipping</Text>
              <Text style={styles.summaryValue}>
                {(order.pricing.shipping || 0) === 0 ? 'Free' : `$${(order.pricing.shipping || 0).toFixed(2)}`}
              </Text>
            </View>
            
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>${(order.pricing.total || 0).toFixed(2)}</Text>
            </View>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actionsSection}>
          {order.status === 'delivered' && (
            <Button
              title="Reorder Items"
              onPress={handleReorder}
              fullWidth
              size="large"
            />
          )}
          
          <Button
            title="Contact Support"
            onPress={() => router.push('/help-support')}
            variant="outline"
            fullWidth
            size="large"
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorText: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 24,
  },
  errorActions: {
    flexDirection: 'row',
    gap: 12,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  orderInfo: {
    flex: 1,
  },
  orderId: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 4,
  },
  orderDate: {
    fontSize: 14,
    color: '#64748B',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  section: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 12,
  },
  trackingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 16,
    borderRadius: 12,
  },
  trackingInfo: {
    flex: 1,
  },
  trackingLabel: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 4,
  },
  trackingNumber: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1E293B',
  },
  copyButton: {
    padding: 8,
  },
  addressCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F8FAFC',
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  addressInfo: {
    flex: 1,
  },
  addressName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1E293B',
    marginBottom: 4,
  },
  addressText: {
    fontSize: 14,
    color: '#64748B',
    lineHeight: 20,
  },
  paymentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  paymentText: {
    fontSize: 14,
    color: '#1E293B',
  },
  orderItem: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    marginBottom: 8,
    gap: 12,
  },
  itemImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: '#E2E8F0',
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1E293B',
    marginBottom: 2,
  },
  itemBrand: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 6,
  },
  itemPricing: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  itemQuantity: {
    fontSize: 12,
    color: '#64748B',
  },
  itemPrice: {
    fontSize: 12,
    color: '#64748B',
  },
  itemTotal: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1E293B',
  },
  summaryCard: {
    backgroundColor: '#F8FAFC',
    padding: 16,
    borderRadius: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#64748B',
  },
  summaryValue: {
    fontSize: 14,
    color: '#1E293B',
  },
  discountLabel: {
    color: '#10B981',
  },
  discountValue: {
    color: '#10B981',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingTop: 8,
    marginTop: 8,
    marginBottom: 0,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E293B',
  },
  totalValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E293B',
  },
  actionsSection: {
    padding: 16,
    gap: 12,
  },
});