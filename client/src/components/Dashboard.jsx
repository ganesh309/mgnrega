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
  useColorModeValue,
  useToast,
  Tabs, 
  TabList, 
  TabPanels, 
  Tab, 
  TabPanel,
  Progress,
  Icon,
  Tooltip,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText
} from '@chakra-ui/react';
import { FaInfoCircle, FaChartLine, FaChartPie } from 'react-icons/fa';
import DataVisualizations from './DataVisualizations';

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
  }, []);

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

  const renderDashboard = () => {
    if (loading) {
      return (
        <VStack spacing={4} align="center" justify="center" minH="300px">
          <Text>Loading data...</Text>
          <Progress size="xs" isIndeterminate w="100%" />
        </VStack>
      );
    }

    if (!data) {
      return (
        <VStack spacing={4} align="center" justify="center" minH="300px">
          <Text>Select a state and district to view MGNREGA data</Text>
        </VStack>
      );
    }

    return (
      <Tabs variant="enclosed" colorScheme="teal" isLazy>
        <TabList>
          <Tab>
            <HStack spacing={2}>
              <Icon as={FaChartLine} />
              <Text>Overview</Text>
            </HStack>
          </Tab>
          <Tab>
            <HStack spacing={2}>
              <Icon as={FaChartPie} />
              <Text>Detailed Visualizations</Text>
            </HStack>
          </Tab>
        </TabList>

        <TabPanels>
          <TabPanel p={4}>
            <VStack spacing={6} align="stretch">
              {/* Summary Cards */}
              <SimpleGrid columns={{ base: 1, md: 3 }} spacing={4}>
                <StatCard
                  title="Total Households Worked"
                  value={data.summary?.total_households_worked?.toLocaleString() || 'N/A'}
                  helpText={`Out of ${data.summary?.total_no_of_active_job_cards?.toLocaleString() || 'N/A'} active job cards`}
                  tooltip="Number of households that worked under MGNREGA in the selected district"
                />
                <StatCard
                  title="Average Days of Employment"
                  value={data.summary?.average_days_of_employment_provided_per_household ? 
                    Number(data.summary.average_days_of_employment_provided_per_household).toFixed(1) : 'N/A'}
                  helpText="Days per household"
                  tooltip="Average number of days of employment provided per household"
                />
                <StatCard
                  title="Average Wage Rate"
                  value={`₹${data.summary?.average_wage_rate_per_day_per_person ? 
                    Number(data.summary.average_wage_rate_per_day_per_person).toFixed(2) : 'N/A'}`}
                  helpText="Per day per person"
                  tooltip="Average wage rate per day per person"
                />
              </SimpleGrid>

              {/* Quick Stats */}
              <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={4}>
                <StatCard
                  title="Total Workers"
                  value={data.summary?.total_no_of_workers?.toLocaleString() || 'N/A'}
                  helpText="Registered workers"
                />
                <StatCard
                  title="Active Workers"
                  value={data.summary?.total_no_of_active_workers?.toLocaleString() || 'N/A'}
                  helpText="Currently working"
                />
                <StatCard
                  title="100 Days Completion"
                  value={data.summary?.total_no_of_hhs_completed_100_days_of_wage_employment?.toLocaleString() || '0'}
                  helpText="Households completed 100 days"
                />
                <StatCard
                  title="Timely Payments"
                  value={`${data.summary?.percentage_payments_gererated_within_15_days || 0}%`}
                  helpText="Within 15 days"
                />
              </SimpleGrid>
            </VStack>
          </TabPanel>
          
          <TabPanel p={0}>
            <DataVisualizations data={data} />
          </TabPanel>
        </TabPanels>
      </Tabs>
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
        {renderDashboard()}
      </VStack>
    </Container>
  );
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

export default Dashboard;