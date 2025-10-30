import React from 'react';
import {
  Box,
  SimpleGrid,
  Heading,
  Text,
  VStack,
  HStack,
  Divider,
  useColorModeValue,
  Tabs, TabList, TabPanels, Tab, TabPanel
} from '@chakra-ui/react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const DataVisualizations = ({ data }) => {
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.600');

  if (!data) return null;

  const { summary, monthlyData = [] } = data;

  // Map the API response fields to our expected format
  const mapSummaryData = (data) => ({
    // Map fields from API response to our expected format
    approved_labour_budget: parseFloat(data.Approved_Labour_Budget || 0) * 100000, // Convert to actual value
    average_wage_rate_per_day_per_person: parseFloat(data.Average_Wage_rate_per_day_per_person || 0),
    average_days_of_employment_provided_per_household: parseInt(data.Average_days_of_employment_provided_per_Household || 0),
    differently_abled_persons_worked: parseInt(data.Differently_abled_persons_worked || 0),
    material_and_skilled_wages: parseFloat(data.Material_and_skilled_Wages || 0) * 100000, // Convert to actual value
    no_of_completed_works: parseInt(data.Number_of_Completed_Works || 0),
    no_of_gps_with_nil_exp: parseInt(data.Number_of_GPs_with_NIL_exp || 0),
    no_of_ongoing_works: parseInt(data.Number_of_Ongoing_Works || 0),
    sc_persondays: parseInt(data.SC_persondays || 0),
    sc_workers_against_active_workers: parseInt(data.SC_workers_against_active_workers || 0),
    st_persondays: parseInt(data.ST_persondays || 0),
    st_workers_against_active_workers: parseInt(data.ST_workers_against_active_workers || 0),
    total_adm_expenditure: parseFloat(data.Total_Adm_Expenditure || 0) * 100000, // Convert to actual value
    total_exp: parseFloat(data.Total_Exp || 0) * 100000, // Convert to actual value
    total_households_worked: parseInt(data.Total_Households_Worked || 0),
    // Add any other fields you need to map
  });

  // Get the mapped summary data
  const mappedSummary = mapSummaryData(summary || {});

  // Prepare data for charts with mapped data
  const employmentData = [
    { name: 'SC Workers', value: mappedSummary.sc_workers_against_active_workers },
    { name: 'ST Workers', value: mappedSummary.st_workers_against_active_workers },
    { name: 'Differently Abled', value: mappedSummary.differently_abled_persons_worked },
  ].filter(item => item.value > 0);

  const expenditureData = [
    { name: 'Wages', value: mappedSummary.total_exp - mappedSummary.material_and_skilled_wages - mappedSummary.total_adm_expenditure },
    { name: 'Material', value: mappedSummary.material_and_skilled_wages },
    { name: 'Admin', value: mappedSummary.total_adm_expenditure },
  ].filter(item => item.value > 0);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEEAD'];

  // Prepare detailed data for visualizations using mapped data
  const detailedData = [
    { name: 'Approved Labour Budget', value: mappedSummary.approved_labour_budget },
    { name: 'Material & Skilled Wages', value: mappedSummary.material_and_skilled_wages },
    { name: 'Completed Works', value: mappedSummary.no_of_completed_works },
    { name: 'Ongoing Works', value: mappedSummary.no_of_ongoing_works },
    { name: 'SC Person Days', value: mappedSummary.sc_persondays },
    { name: 'ST Person Days', value: mappedSummary.st_persondays },
    { name: 'Total Administrative Expenditure', value: mappedSummary.total_adm_expenditure },
    { name: 'Total Expenditure', value: mappedSummary.total_exp },
    { name: 'Total Households Worked', value: mappedSummary.total_households_worked },
    { name: 'SC Workers', value: mappedSummary.sc_workers_against_active_workers },
    { name: 'ST Workers', value: mappedSummary.st_workers_against_active_workers },
    { name: 'Differently Abled Workers', value: mappedSummary.differently_abled_persons_worked },
  ].filter(item => item.value > 0).sort((a, b) => b.value - a.value);

  // Prepare category-wise data
  const categoryData = [
    { name: 'SC Workers', value: mappedSummary.sc_workers_against_active_workers },
    { name: 'ST Workers', value: mappedSummary.st_workers_against_active_workers },
    { name: 'Differently Abled', value: mappedSummary.differently_abled_persons_workers },
  ].filter(item => item.value > 0);

  // Prepare works data
  const worksData = [
    { name: 'Completed', value: mappedSummary.no_of_completed_works },
    { name: 'Ongoing', value: mappedSummary.no_of_ongoing_works },
    { name: 'GPs with NIL Expenditure', value: mappedSummary.no_of_gps_with_nil_exp },
  ].filter(item => item.value > 0);

  // Prepare financial data with mapped values
  const financialData = [
    { 
      name: 'Wages', 
      value: mappedSummary.total_exp - mappedSummary.material_and_skilled_wages - mappedSummary.total_adm_expenditure 
    },
    { 
      name: 'Material & Skilled Wages', 
      value: mappedSummary.material_and_skilled_wages 
    },
    { 
      name: 'Admin Expenditure', 
      value: mappedSummary.total_adm_expenditure 
    },
  ].filter(item => item.value > 0);

  // Format currency
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(value);
  };

  // Custom tooltip formatter
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <Box bg={cardBg} p={3} border="1px" borderColor={borderColor} borderRadius="md">
          <Text fontWeight="bold">{label}</Text>
          <Text>{formatCurrency(payload[0].value)}</Text>
        </Box>
      );
    }
    return null;
  };

  return (
    <Box p={4}>
      <Tabs variant="enclosed" colorScheme="teal" isLazy>
        <TabList overflowX="auto" overflowY="hidden">
          <Tab>Overview</Tab>
          <Tab>Employment</Tab>
          <Tab>Expenditure</Tab>
          <Tab>Works</Tab>
          <Tab>Monthly Trends</Tab>
          <Tab>All Metrics</Tab>
        </TabList>

        <TabPanels>
          {/* Overview Tab */}
          <TabPanel p={4}>
            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={4}>
              <StatCard 
                title="Total Workers" 
                value={summary.total_no_of_workers?.toLocaleString() || 'N/A'}
                description="Total number of workers registered"
              />
              <StatCard 
                title="Active Workers" 
                value={summary.total_no_of_active_workers?.toLocaleString() || 'N/A'}
                description="Currently active workers"
              />
              <StatCard 
                title="Households Worked" 
                value={summary.total_households_worked?.toLocaleString() || 'N/A'}
                description="Total households benefited"
              />
              <StatCard 
                title="Avg. Days of Work" 
                value={summary.average_days_of_employment_provided_per_household?.toFixed(1) || 'N/A'}
                description="Per household this year"
              />
              <StatCard 
                title="100 Days Completion" 
                value={summary.total_no_of_hhs_completed_100_days_of_wage_employment?.toLocaleString() || 'N/A'}
                description="Households completed 100 days"
              />
              <StatCard 
                title="Timely Payments" 
                value={`${summary.percentage_payments_gererated_within_15_days || 0}%`}
                description="Payments within 15 days"
              />
            </SimpleGrid>
          </TabPanel>

          {/* Employment Tab */}
          <TabPanel p={4}>
            <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={6}>
              <Box bg={cardBg} p={4} borderRadius="md" border="1px" borderColor={borderColor}>
                <Heading size="md" mb={4}>Workforce Distribution</Heading>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={employmentData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    >
                      {employmentData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => value.toLocaleString()} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </Box>

              <Box bg={cardBg} p={4} borderRadius="md" border="1px" borderColor={borderColor}>
                <Heading size="md" mb={4}>Employment Metrics</Heading>
                <VStack spacing={4} align="stretch">
                  <MetricItem 
                    label="Average Wage Rate" 
                    value={`₹${summary.average_wage_rate_per_day_per_person?.toFixed(2) || 'N/A'}`}
                    helpText="Per day per person"
                  />
                  <Divider />
                  <MetricItem 
                    label="SC Workers" 
                    value={`${summary.sc_workers_against_active_workers?.toLocaleString() || 'N/A'}`}
                    helpText="Scheduled Caste workers"
                  />
                  <Divider />
                  <MetricItem 
                    label="ST Workers" 
                    value={`${summary.st_workers_against_active_workers?.toLocaleString() || 'N/A'}`}
                    helpText="Scheduled Tribe workers"
                  />
                  <Divider />
                  <MetricItem 
                    label="Women Participation" 
                    value={`${((summary.women_persondays / summary.total_no_of_workers) * 100 || 0).toFixed(1)}%`}
                    helpText="Percentage of total workers"
                  />
                </VStack>
              </Box>
            </SimpleGrid>
          </TabPanel>

          {/* Expenditure Tab */}
          <TabPanel p={4}>
            <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={6}>
              <Box bg={cardBg} p={4} borderRadius="md" border="1px" borderColor={borderColor}>
                <Heading size="md" mb={4}>Expenditure Breakdown</Heading>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={expenditureData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    >
                      {expenditureData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </Box>

              <Box bg={cardBg} p={4} borderRadius="md" border="1px" borderColor={borderColor}>
                <Heading size="md" mb={4}>Financial Metrics</Heading>
                <VStack spacing={4} align="stretch">
                  <MetricItem 
                    label="Total Expenditure" 
                    value={`₹${(summary.total_exp || 0).toLocaleString()}`}
                    helpText="Total amount spent"
                  />
                  <Divider />
                  <MetricItem 
                    label="Wages Paid" 
                    value={`₹${(summary.wages || 0).toLocaleString()}`}
                    helpText="Total wages disbursed"
                  />
                  <Divider />
                  <MetricItem 
                    label="Admin Expenses" 
                    value={`₹${(summary.total_adm_expenditure || 0).toLocaleString()}`}
                    helpText="Administrative costs"
                  />
                  <Divider />
                  <MetricItem 
                    label="Material & Skilled Wages" 
                    value={`₹${(summary.material_and_skilled_wages || 0).toLocaleString()}`}
                    helpText="Cost of materials and skilled labor"
                  />
                </VStack>
              </Box>
            </SimpleGrid>
          </TabPanel>

          {/* Works Tab */}
          <TabPanel p={4}>
            <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={6}>
              <Box bg={cardBg} p={4} borderRadius="md" border="1px" borderColor={borderColor}>
                <Heading size="md" mb={4}>Works Status</Heading>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={[
                      {
                        name: 'Works',
                        Completed: summary.no_of_completed_works || 0,
                        Ongoing: summary.no_of_ongoing_works || 0,
                      }
                    ]}
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="Completed" fill="#4CAF50" name="Completed Works" />
                    <Bar dataKey="Ongoing" fill="#2196F3" name="Ongoing Works" />
                  </BarChart>
                </ResponsiveContainer>
              </Box>

              <Box bg={cardBg} p={4} borderRadius="md" border="1px" borderColor={borderColor}>
                <Heading size="md" mb={4}>Works Metrics</Heading>
                <VStack spacing={4} align="stretch">
                  <MetricItem 
                    label="Total Works Taken Up" 
                    value={(summary.total_no_of_works_takenup || 0).toLocaleString()}
                    helpText="Number of works initiated"
                  />
                  <Divider />
                  <MetricItem 
                    label="Completed Works" 
                    value={`${summary.no_of_completed_works || 0}`}
                    helpText="Works successfully completed"
                  />
                  <Divider />
                  <MetricItem 
                    label="Ongoing Works" 
                    value={`${summary.no_of_ongoing_works || 0}`}
                    helpText="Works currently in progress"
                  />
                  <Divider />
                  <MetricItem 
                    label="GPs with NIL Expenditure" 
                    value={`${summary.no_of_gps_with_nil_exp || 0}`}
                    helpText="Gram Panchayats with no expenditure"
                  />
                </VStack>
              </Box>
            </SimpleGrid>
          </TabPanel>

          {/* Monthly Trends Tab */}
          <TabPanel p={4}>
            <Box bg={cardBg} p={4} borderRadius="md" border="1px" borderColor={borderColor} mb={6}>
              <Heading size="md" mb={4}>Monthly Employment Trends</Heading>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart
                  data={monthlyData}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => value.toLocaleString()} />
                  <Legend />
                  <Line type="monotone" dataKey="total_households_worked" stroke="#8884d8" name="Households Worked" />
                  <Line type="monotone" dataKey="total_individuals_worked" stroke="#82ca9d" name="Individuals Worked" />
                </LineChart>
              </ResponsiveContainer>
            </Box>

            <Box bg={cardBg} p={4} borderRadius="md" border="1px" borderColor={borderColor}>
              <Heading size="md" mb={4}>Monthly Expenditure Trends</Heading>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart
                  data={monthlyData}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
                  <Legend />
                  <Bar dataKey="wages" fill="#8884d8" name="Wages" />
                  <Bar dataKey="material_and_skilled_wages" fill="#82ca9d" name="Material & Skilled Wages" />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </TabPanel>
          {/* All Metrics Tab */}
          <TabPanel p={0}>
            <VStack spacing={6} align="stretch">
              {/* Overview Cards */}
              <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={4}>
                <StatCard 
                  title="Total Budget" 
                  value={formatCurrency(summary.approved_labour_budget || 0)}
                  description="Approved Labour Budget"
                />
                <StatCard 
                  title="Total Expenditure" 
                  value={formatCurrency(summary.total_exp || 0)}
                  description={`${((summary.total_exp / summary.approved_labour_budget) * 100 || 0).toFixed(1)}% of budget`}
                />
                <StatCard 
                  title="Total Workers" 
                  value={(summary.total_no_of_workers || 0).toLocaleString()}
                  description={`${summary.total_no_of_active_workers || 0} active`}
                />
                <StatCard 
                  title="Works Completed" 
                  value={`${summary.no_of_completed_works || 0} / ${summary.total_no_of_works_takenup || 0}`}
                  description={`${((summary.no_of_completed_works / summary.total_no_of_works_takenup) * 100 || 0).toFixed(1)}% completion`}
                />
              </SimpleGrid>

              {/* Main Metrics Bar Chart */}
              <Box bg={cardBg} p={4} borderRadius="md" border="1px" borderColor={borderColor}>
                <Heading size="md" mb={4}>Key Metrics Overview</Heading>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart
                    data={detailedData.slice(0, 10)} // Show top 10 metrics
                    layout="vertical"
                    margin={{ top: 5, right: 30, left: 200, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" tickFormatter={(value) => formatCurrency(value)} />
                    <YAxis 
                      dataKey="name" 
                      type="category" 
                      width={180}
                      tick={{ fontSize: 12 }}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="value" fill="#8884d8" name="Value" />
                  </BarChart>
                </ResponsiveContainer>
              </Box>

              {/* Category Distribution */}
              <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
                <Box bg={cardBg} p={4} borderRadius="md" border="1px" borderColor={borderColor}>
                  <Heading size="md" mb={4}>Workforce Distribution</Heading>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [value.toLocaleString(), 'Workers']} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </Box>

                <Box bg={cardBg} p={4} borderRadius="md" border="1px" borderColor={borderColor}>
                  <Heading size="md" mb={4}>Works Status</Heading>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={worksData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      >
                        {worksData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [value.toLocaleString(), 'Works']} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </Box>
              </SimpleGrid>

              {/* Financial Breakdown */}
              <Box bg={cardBg} p={4} borderRadius="md" border="1px" borderColor={borderColor}>
                <Heading size="md" mb={4}>Financial Distribution</Heading>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart
                    data={financialData}
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis tickFormatter={(value) => formatCurrency(value)} />
                    <Tooltip formatter={(value) => [formatCurrency(value), 'Amount']} />
                    <Legend />
                    <Bar dataKey="value" name="Amount" fill="#4CAF50" />
                  </BarChart>
                </ResponsiveContainer>
              </Box>

              {/* Additional Metrics */}
              <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={4}>
                <MetricItem 
                  label="Average Days of Employment"
                  value={summary.average_days_of_employment_provided_per_household?.toFixed(1) || '0'}
                  helpText="Per household"
                />
                <MetricItem 
                  label="Average Wage Rate"
                  value={`₹${summary.average_wage_rate_per_day_per_person?.toFixed(2) || '0'}`}
                  helpText="Per day per person"
                />
                <MetricItem 
                  label="Timely Payments"
                  value={`${summary.percentage_payments_gererated_within_15_days || 0}%`}
                  helpText="Within 15 days"
                />
              </SimpleGrid>
            </VStack>
          </TabPanel>
        </TabPanels>
      </Tabs>
    </Box>
  );
};

// Helper Components
const StatCard = ({ title, value, description }) => (
  <Box 
    bg={useColorModeValue('white', 'gray.800')} 
    p={4} 
    borderRadius="md" 
    border="1px" 
    borderColor={useColorModeValue('gray.200', 'gray.600')}
    _hover={{ transform: 'translateY(-2px)', shadow: 'md' }}
    transition="all 0.2s"
  >
    <Text fontSize="sm" color="gray.500" mb={1}>
      {title}
    </Text>
    <Heading size="lg" mb={1}>
      {value}
    </Heading>
    <Text fontSize="xs" color="gray.500">
      {description}
    </Text>
  </Box>
);

const MetricItem = ({ label, value, helpText }) => (
  <Box>
    <HStack justify="space-between" align="center">
      <Text fontWeight="medium">{label}</Text>
      <Text fontWeight="bold">{value}</Text>
    </HStack>
    {helpText && (
      <Text fontSize="xs" color="gray.500" mt={1}>
        {helpText}
      </Text>
    )}
  </Box>
);

export default DataVisualizations;
