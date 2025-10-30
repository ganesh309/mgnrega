import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Container,
  VStack,
  HStack,
  Select,
  Heading,
  Text,
  Box,
  SimpleGrid,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  useColorModeValue,
  Progress,
  Icon,
  Tooltip,
  useToast,
  Button
} from '@chakra-ui/react';
import { FaInfoCircle, FaDownload } from 'react-icons/fa';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, 
  Legend, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';

const Dashboard = () => {
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [selectedState, setSelectedState] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  // Color scheme for charts
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  // Fetch all states on component mount
  useEffect(() => {
    const fetchStates = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/states');
        setStates(response.data);
      } catch (error) {
        console.error('Error fetching states:', error);
        toast({
          title: 'Error',
          description: 'Failed to load states. Please try again later.',
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
      }
    };

    fetchStates();
  }, [toast]);

  // Fetch districts when a state is selected
  const handleStateChange = async (e) => {
    const state = e.target.value;
    setSelectedState(state);
    setSelectedDistrict('');
    setDistricts([]);
    setData(null);

    if (!state) return;

    try {
      const response = await axios.get(`http://localhost:5000/api/districts/${state}`);
      setDistricts(response.data);
    } catch (error) {
      console.error('Error fetching districts:', error);
      toast({
        title: 'Error',
        description: 'Failed to load districts. Please try again.',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    }
  };

  // Fetch MGNREGA data when a district is selected
  const handleDistrictChange = async (e) => {
    const district = e.target.value;
    setSelectedDistrict(district);
    setData(null);

    if (!district || !selectedState) return;

    setLoading(true);
    try {
      const response = await axios.get('http://localhost:5000/api/mgnrega-data', {
        params: { state: selectedState, district }
      });
      setData(response.data);
    } catch (error) {
      console.error('Error fetching MGNREGA data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load MGNREGA data. Please try again.',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  // Prepare data for charts
  const getEmploymentData = () => {
    if (!data) return [];
    return [
      { name: 'SC', value: data.SC_persondays || 0, label: 'SC Person Days' },
      { name: 'ST', value: data.ST_persondays || 0, label: 'ST Person Days' },
      { name: 'Women', value: data.Women_Persondays || 0, label: 'Women Person Days' },
      { name: 'Differently Abled', value: data.Differently_abled_persons_worked || 0, label: 'Differently Abled' },
    ];
  };

  const getWorksData = () => {
    if (!data) return [];
    return [
      { name: 'Completed', value: data.Number_of_Completed_Works || 0 },
      { name: 'Ongoing', value: data.Number_of_Ongoing_Works || 0 },
    ];
  };

  const getExpenditureData = () => {
    if (!data) return [];
    return [
      { name: 'Wages', value: data.Wages || 0 },
      { name: 'Material & Skilled Wages', value: data.Material_and_skilled_Wages || 0 },
      { name: 'Admin Expenditure', value: data.Total_Adm_Expenditure || 0 },
    ].filter(item => item.value > 0);
  };

  // Custom tooltip for charts
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <Box bg="white" p={2} border="1px" borderColor="gray.200" borderRadius="md">
          <p>{`${payload[0].payload.label || label}: ${payload[0].value.toLocaleString()}`}</p>
        </Box>
      );
    }
    return null;
  };

  // Function to safely format numbers with commas
  const formatNumber = (num) => {
    const number = Number(num);
    return !isNaN(number) ? number.toLocaleString() : '0';
  };

  // Function to safely format decimal numbers
  const formatDecimal = (num, decimals = 2) => {
    const number = Number(num);
    return !isNaN(number) ? number.toFixed(decimals) : '0.00';
  };

  // Function to handle data download
  const handleDownload = () => {
    if (!data) return;
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mgnrega-${selectedDistrict}-data.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Reusable Stat Card Component
  const StatCard = ({ title, value, helpText, tooltip }) => {
    return (
      <Box 
        bg={useColorModeValue('white', 'gray.700')} 
        p={4} 
        borderRadius="lg" 
        boxShadow="md"
        borderLeft="4px solid"
        borderColor="teal.400"
      >
        <HStack justify="space-between" align="flex-start">
          <Stat>
            <StatLabel color={useColorModeValue('gray.600', 'gray.300')} display="flex" alignItems="center">
              {title}
              {tooltip && (
                <Tooltip label={tooltip} hasArrow>
                  <span>
                    <Icon as={FaInfoCircle} ml={2} color="gray.400" />
                  </span>
                </Tooltip>
              )}
            </StatLabel>
            <StatNumber fontSize="xl" my={2}>{value}</StatNumber>
            {helpText && <StatHelpText m={0}>{helpText}</StatHelpText>}
          </Stat>
        </HStack>
      </Box>
    );
  };

  // Reusable Chart Box Component
  const ChartBox = ({ title, children }) => {
    return (
      <Box 
        bg={useColorModeValue('white', 'gray.700')} 
        p={4} 
        borderRadius="lg" 
        boxShadow="md"
      >
        <Heading size="md" mb={4}>{title}</Heading>
        {children}
      </Box>
    );
  };

  return (
    <Container maxW="container.xl" py={8}>
      <VStack spacing={6} align="stretch">
        <Heading as="h1" size="xl" textAlign="center" color="teal.600">
          MGNREGA District Dashboard
        </Heading>
        
        {/* Selection Controls */}
        <Box 
          bg={useColorModeValue('white', 'gray.800')} 
          p={6} 
          borderRadius="lg" 
          boxShadow="md"
        >
          <VStack spacing={4} align="stretch">
            <Box>
              <Text mb={2} fontWeight="medium">Select State</Text>
              <Select
                placeholder="Select State"
                value={selectedState}
                onChange={handleStateChange}
                size="lg"
                bg="white"
              >
                {states.map((state) => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                ))}
              </Select>
            </Box>

            <Box>
              <Text mb={2} fontWeight="medium">Select District</Text>
              <Select
                placeholder="Select District"
                value={selectedDistrict}
                onChange={handleDistrictChange}
                isDisabled={!selectedState}
                size="lg"
                bg="white"
              >
                {districts.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </Select>
            </Box>
          </VStack>
        </Box>

        {loading && <Progress size="xs" isIndeterminate />}

        {data && (
          <VStack spacing={6} align="stretch">
            {/* Summary Cards */}
            <SimpleGrid columns={{ base: 1, md: 3 }} spacing={4}>
              <StatCard
                title="Total Households Worked"
                value={formatNumber(data.Total_Households_Worked) || 'N/A'}
                helpText={`Out of ${formatNumber(data.Total_No_of_Active_Job_Cards) || 'N/A'} active job cards`}
                tooltip="Number of households that worked under MGNREGA in the selected district"
              />
              <StatCard
                title="Average Days of Employment"
                value={formatDecimal(data.Average_days_of_employment_provided_per_Household, 1)}
                helpText="Days per household"
                tooltip="Average number of days of employment provided per household"
              />
              <StatCard
                title="Average Wage Rate"
                value={`₹${formatDecimal(data.Average_Wage_rate_per_day_person, 2)}`}
                helpText="Per day per person"
                tooltip="Average wage rate per day per person"
              />
            </SimpleGrid>

            {/* Employment Distribution */}
            <ChartBox title="Employment Distribution">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={getEmploymentData()}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    nameKey="name"
                    label={({ name, percent }) => 
                      `${name}: ${(percent * 100).toFixed(0)}%`
                    }
                  >
                    {getEmploymentData().map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip 
                    content={<CustomTooltip />}
                    formatter={(value) => [value.toLocaleString(), 'Person Days']}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </ChartBox>

            {/* Works Status and Expenditure */}
            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
              <ChartBox title="Works Status">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={getWorksData()}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      nameKey="name"
                      label={({ name, percent }) => 
                        `${name}: ${(percent * 100).toFixed(0)}%`
                      }
                    >
                      {getWorksData().map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip 
                      formatter={(value) => [value.toLocaleString(), 'Works']}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </ChartBox>

              <ChartBox title="Expenditure Distribution">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={getExpenditureData()}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <RechartsTooltip 
                      formatter={(value) => [`₹${value.toLocaleString()}`, 'Amount']}
                    />
                    <Legend />
                    <Bar dataKey="value" name="Amount (₹)" fill="#82ca9d" />
                  </BarChart>
                </ResponsiveContainer>
              </ChartBox>
            </SimpleGrid>

            {/* Additional Stats */}
            <SimpleGrid columns={{ base: 1, md: 3 }} spacing={4}>
              <StatCard
                title="SC Person Days"
                value={formatNumber(data.SC_persondays) || '0'}
                helpText={`${((data.SC_persondays / (data.Total_No_of_Active_Workers * 30)) * 100 || 0).toFixed(1)}% of potential`}
                tooltip="Scheduled Caste person-days of employment generated"
              />
              <StatCard
                title="ST Person Days"
                value={formatNumber(data.ST_persondays) || '0'}
                helpText={`${((data.ST_persondays / (data.Total_No_of_Active_Workers * 30)) * 100 || 0).toFixed(1)}% of potential`}
                tooltip="Scheduled Tribe person-days of employment generated"
              />
              <StatCard
                title="Women Participation"
                value={formatNumber(data.Women_Persondays) || '0'}
                helpText={`${((data.Women_Persondays / (data.Total_No_of_Active_Workers * 30)) * 100 || 0).toFixed(1)}% of total`}
                tooltip="Women person-days of employment generated"
              />
            </SimpleGrid>

            {/* Performance Indicators */}
            <ChartBox title="Performance Indicators">
              <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                <Box>
                  <Text fontWeight="medium" mb={2}>100 Days Completion</Text>
                  <Progress 
                    value={data.Total_No_of_HHs_completed_100_Days_of_Wage_Employment || 0} 
                    max={data.Total_Households_Worked || 1} 
                    size="lg" 
                    colorScheme="green" 
                    borderRadius="full"
                  />
                  <Text fontSize="sm" mt={1}>
                    {formatNumber(data.Total_No_of_HHs_completed_100_Days_of_Wage_Employment) || 0} of {formatNumber(data.Total_Households_Worked) || 0} households
                  </Text>
                </Box>
                <Box>
                  <Text fontWeight="medium" mb={2}>Timely Payments</Text>
                  <Progress 
                    value={data.percentage_payments_gererated_within_15_days || 0} 
                    max={100} 
                    size="lg" 
                    colorScheme="blue" 
                    borderRadius="full"
                  />
                  <Text fontSize="sm" mt={1}>
                    {formatNumber(data.percentage_payments_gererated_within_15_days) || 0}% within 15 days
                  </Text>
                </Box>
              </SimpleGrid>
            </ChartBox>

            {/* Download Button */}
            <Box textAlign="right">
              <Button 
                leftIcon={<FaDownload />} 
                colorScheme="teal" 
                onClick={handleDownload}
                isDisabled={!data}
              >
                Download Data
              </Button>
            </Box>

            {/* Raw Data */}
            <Box 
              bg={useColorModeValue('white', 'gray.800')} 
              p={6} 
              borderRadius="lg" 
              boxShadow="md"
            >
              <Heading size="md" mb={4}>Detailed Information</Heading>
              <Box 
                maxH="400px" 
                overflowY="auto" 
                p={4} 
                bg={useColorModeValue('gray.50', 'gray.700')} 
                borderRadius="md"
              >
                <pre style={{ fontSize: '0.8rem' }}>
                  {JSON.stringify(data, null, 2)}
                </pre>
              </Box>
            </Box>
          </VStack>
        )}
      </VStack>
    </Container>
  );
};

export default Dashboard;
