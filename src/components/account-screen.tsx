import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { KeyboardScreen } from '@/components/keyboard';
import { Avatar, Button, Row, ui } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { showAlert } from '@/lib/alert';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useRole } from '@/lib/role';
import { vehicleInfo } from '@/lib/vehicles';

/** Account tab shared by the customer and driver sides, including driver vehicle profile editing. */
export function AccountScreen() {
  const { role, setRole } = useRole();
  const { customer, driver, customerToken, driverToken, driverClient, isAuthenticated, updateDriverProfile, logout } =
    useAuth();
  const isDriver = role === 'driver';

  const [editingProfile, setEditingProfile] = useState(false);
  const [fullName, setFullName] = useState(driver?.full_name ?? '');
  const [licenseNumber, setLicenseNumber] = useState(driver?.license_number ?? '');
  const [vehiclePlate, setVehiclePlate] = useState(driver?.vehicle_plate ?? '');
  const [vehicleName, setVehicleName] = useState(driver?.vehicle_name ?? '');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const missingDriverVehicleInfo = Boolean(isDriver && driver && (!driver.license_number || !driver.vehicle_plate));

  const openEditor = () => {
    if (!driver) return;
    setFullName(driver.full_name ?? '');
    setLicenseNumber(driver.license_number ?? '');
    setVehiclePlate(driver.vehicle_plate ?? '');
    setVehicleName(driver.vehicle_name ?? '');
    setFormError(null);
    setEditingProfile(true);
  };

  const handleSaveDriverProfile = async () => {
    if (!driver) return;
    if (!fullName.trim()) {
      setFormError('Vui lòng nhập họ và tên.');
      return;
    }
    if (!licenseNumber.trim()) {
      setFormError('Vui lòng nhập số bằng lái xe (GPLX).');
      return;
    }
    if (!vehiclePlate.trim()) {
      setFormError('Vui lòng nhập biển số xe.');
      return;
    }

    setFormError(null);
    setSaving(true);
    try {
      const updated = await api.auth.driver.updateMe(driverClient, {
        full_name: fullName.trim(),
        license_number: licenseNumber.trim(),
        vehicle_plate: vehiclePlate.trim(),
        vehicle_type: 'bike',
        vehicle_name: vehicleName.trim(),
      });
      await updateDriverProfile(updated);
      setEditingProfile(false);
      showAlert('Thành công', 'Đã cập nhật hồ sơ tài xế.');
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Không thể cập nhật hồ sơ.');
    } finally {
      setSaving(false);
    }
  };

  const switchRole = async () => {
    const nextRole = isDriver ? 'customer' : 'driver';
    await setRole(nextRole);
    if (nextRole === 'driver') {
      if (driver && driverToken) {
        router.replace('/driver');
      } else {
        router.replace('/auth/login?role=driver');
      }
    } else {
      if (customer && customerToken) {
        router.replace('/customer');
      } else {
        router.replace('/auth/login?role=customer');
      }
    }
  };

  const handleLogout = async () => {
    await logout();
    router.replace(isDriver ? '/auth/login?role=driver' : '/auth/login?role=customer');
  };

  const handleAuthPress = () => {
    router.push({
      pathname: '/auth/login',
      params: { role: role ?? 'customer' },
    });
  };

  const displayName = isDriver
    ? driver?.full_name || (isAuthenticated ? 'Tài xế GoXe' : 'Khách vãng lai')
    : customer?.full_name || (isAuthenticated ? 'Khách hàng GoXe' : 'Khách vãng lai');

  const displaySubtitle = isDriver
    ? driver
      ? `Tài xế · ${driver.vehicle_plate || 'Chưa cập nhật biển số'} · ${driver.phone}`
      : 'Tài xế GoXe'
    : customer
      ? `Khách hàng · ${customer.phone}`
      : 'Khách hàng GoXe';

  const vInfo = vehicleInfo(driver?.vehicle_type);

  return (
    <SafeAreaView style={ui.screen} edges={['top']}>
      <KeyboardScreen contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Avatar
            name={displayName}
            color={isDriver ? Colors.driver : Colors.primary}
            size={64}
          />
          <View style={{ flex: 1 }}>
            <Text style={ui.h2}>{displayName}</Text>
            <Text style={ui.muted}>{displaySubtitle}</Text>
          </View>
        </View>

        {!isAuthenticated ? (
          <View style={[ui.card, styles.loginPrompt]}>
            <Text style={ui.h2}>Bạn chưa đăng nhập</Text>
            <Text style={ui.muted}>
              Đăng nhập hoặc đăng ký tài khoản để quản lý chuyến xe và lưu thông tin.
            </Text>
            <Button
              title="Đăng nhập / Đăng ký"
              variant={isDriver ? 'driver' : 'primary'}
              onPress={handleAuthPress}
            />
          </View>
        ) : (
          <>
            {missingDriverVehicleInfo && !editingProfile && (
              <View style={styles.warningBox}>
                <Ionicons name="alert-circle-outline" size={20} color={Colors.warning} />
                <Text style={styles.warningText}>
                  Hồ sơ chưa đầy đủ. Vui lòng cập nhật số bằng lái (GPLX) và biển số xe để bật trực tuyến nhận chuyến.
                </Text>
              </View>
            )}

            <View style={ui.card}>
              <Row
                icon="person-outline"
                title="Thông tin tài khoản"
                subtitle={isDriver ? driver?.phone : customer?.email || customer?.phone}
              />
              {isDriver && driver ? (
                editingProfile ? (
                  <View style={styles.editForm}>
                    <View style={styles.fieldGroup}>
                      <Text style={styles.fieldLabel}>Họ và tên *</Text>
                      <TextInput
                        value={fullName}
                        onChangeText={(t) => {
                          setFullName(t);
                          setFormError(null);
                        }}
                        placeholder="VD: Nguyễn Văn Bình"
                        placeholderTextColor={Colors.textSecondary}
                        style={styles.textInput}
                      />
                    </View>

                    <View style={styles.fieldGroup}>
                      <Text style={styles.fieldLabel}>Loại phương tiện</Text>
                      <View style={styles.readonlyVehicle}>
                        <Ionicons name="bicycle" size={18} color={Colors.driver} />
                        <Text style={styles.readonlyVehicleText}>GoBike (Xe máy)</Text>
                      </View>
                    </View>

                    <View style={styles.fieldGroup}>
                      <Text style={styles.fieldLabel}>Số bằng lái xe (GPLX) *</Text>
                      <TextInput
                        value={licenseNumber}
                        onChangeText={(t) => {
                          setLicenseNumber(t);
                          setFormError(null);
                        }}
                        placeholder="VD: B1-000001"
                        placeholderTextColor={Colors.textSecondary}
                        autoCapitalize="characters"
                        style={styles.textInput}
                      />
                    </View>

                    <View style={styles.fieldGroup}>
                      <Text style={styles.fieldLabel}>Biển số xe *</Text>
                      <TextInput
                        value={vehiclePlate}
                        onChangeText={(t) => {
                          setVehiclePlate(t);
                          setFormError(null);
                        }}
                        placeholder="VD: 59X2-123.45"
                        placeholderTextColor={Colors.textSecondary}
                        autoCapitalize="characters"
                        style={styles.textInput}
                      />
                    </View>

                    <View style={styles.fieldGroup}>
                      <Text style={styles.fieldLabel}>Tên & màu xe</Text>
                      <TextInput
                        value={vehicleName}
                        onChangeText={setVehicleName}
                        placeholder="VD: Honda Vision · Đỏ"
                        placeholderTextColor={Colors.textSecondary}
                        style={styles.textInput}
                      />
                    </View>

                    {formError && <Text style={styles.errorText}>{formError}</Text>}

                    <View style={styles.editActions}>
                      <Button
                        title="Hủy"
                        variant="secondary"
                        style={{ flex: 1 }}
                        onPress={() => {
                          setEditingProfile(false);
                          setFormError(null);
                          setFullName(driver.full_name ?? '');
                          setLicenseNumber(driver.license_number ?? '');
                          setVehiclePlate(driver.vehicle_plate ?? '');
                          setVehicleName(driver.vehicle_name ?? '');
                        }}
                      />
                      <Button
                        title="Lưu hồ sơ"
                        variant="driver"
                        loading={saving}
                        style={{ flex: 2 }}
                        onPress={handleSaveDriverProfile}
                      />
                    </View>
                  </View>
                ) : (
                  <>
                    <Row
                      icon={vInfo.icon}
                      title="Loại phương tiện"
                      subtitle={vInfo.name}
                    />
                    <Row
                      icon="car-outline"
                      title="Tên & màu xe"
                      subtitle={driver.vehicle_name || 'Chưa cập nhật'}
                    />
                    <Row
                      icon="barcode-outline"
                      title="Biển số xe"
                      subtitle={driver.vehicle_plate || 'Chưa cập nhật'}
                    />
                    <Row
                      icon="document-text-outline"
                      title="Bằng lái xe (GPLX)"
                      subtitle={driver.license_number || 'Chưa cập nhật'}
                    />
                    <Row
                      icon="shield-checkmark-outline"
                      title="Trạng thái duyệt"
                      subtitle={driver.is_approved ? 'Đã duyệt' : 'Chờ duyệt hồ sơ'}
                    />
                    <Row
                      icon="star-outline"
                      title="Đánh giá"
                      subtitle={`★ ${Number(driver.rating ?? 5).toFixed(1)}`}
                    />
                    <Button
                      title={missingDriverVehicleInfo ? 'Bổ sung thông tin xe & GPLX' : 'Cập nhật thông tin xe'}
                      variant="driver"
                      onPress={openEditor}
                      style={{ marginTop: Spacing.sm }}
                    />
                  </>
                )
              ) : (
                <Row
                  icon="card-outline"
                  title="Phương thức thanh toán"
                  subtitle="Tiền mặt"
                />
              )}
            </View>
          </>
        )}

        <Button
          title={isDriver ? 'Chuyển sang chế độ Khách hàng' : 'Chuyển sang chế độ Tài xế'}
          variant="secondary"
          onPress={switchRole}
        />

        {isAuthenticated && (
          <Button
            title="Đăng xuất"
            variant="danger"
            onPress={handleLogout}
          />
        )}
      </KeyboardScreen>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.lg, gap: Spacing.lg },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.lg, paddingVertical: Spacing.md },
  loginPrompt: { gap: Spacing.md },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: '#FEF3C7',
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  warningText: {
    flex: 1,
    fontSize: 13,
    color: '#92400E',
    fontWeight: '500',
  },
  editForm: {
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
  },
  textInput: {
    height: 46,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    fontSize: 15,
    color: Colors.text,
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as Record<string, string>) : {}),
  },
  readonlyVehicle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    height: 46,
    backgroundColor: Colors.driverSoft,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.driver,
    paddingHorizontal: Spacing.md,
  },
  readonlyVehicleText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.driver,
  },
  editActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  errorText: {
    fontSize: 13,
    color: Colors.danger,
    fontWeight: '500',
  },
});
