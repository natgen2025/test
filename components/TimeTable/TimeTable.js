import React, { useState, useEffect } from 'react';
import {
  DataTable,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableHeader,
  TableBody,
  TableCell,
  Button,
  TextInput,
} from '@carbon/react';
import { TrashCan } from '@carbon/icons-react'; // Importing the delete icon

const TimeTable = () => {
  const [timeData, setTimeData] = useState([]);
  const [filterValue, setFilterValue] = useState(''); // State for the filter input
  const [sortOrder, setSortOrder] = useState('asc'); // State for sorting order (asc or desc)

  useEffect(() => {
    const data = loadTimeDataFromLocalStorage();
    const formattedData = formatDataForTable(data);
    setTimeData(formattedData);
  }, []);

  const loadTimeDataFromLocalStorage = () => {
    const data = localStorage.getItem('timeData');
    return data ? JSON.parse(data) : {};
  };

  const formatDataForTable = (data) => {
    const formattedData = [];

    // Iterate through each hashed key in localStorage
    Object.entries(data).forEach(([hashedKey, { pageName, keyName, value, validation, message, show }]) => {
      if (show) { // Only include entries with show = true
        formattedData.push({
          id: hashedKey, // Use hashed key as ID
          pageName,      // Use saved pageName
          timeKey: keyName,  // Use saved keyName
          value,
          validation,
          message,
          actions: 'delete'
        });
      }
    });

    return formattedData;
  };

  const deleteEntry = (id) => {
    const updatedData = { ...loadTimeDataFromLocalStorage() };

    if (updatedData[id]) {
      delete updatedData[id]; // Remove the entry
    }

    // Save updated data back to local storage
    localStorage.setItem('timeData', JSON.stringify(updatedData));

    // Update the state to reflect the changes in the UI
    setTimeData(formatDataForTable(updatedData));
  };

  const downloadJson = () => {
    const data = loadTimeDataFromLocalStorage();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'timeData.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const headers = [
    { key: 'pageName', header: 'Страница' },
    { key: 'timeKey', header: 'Время ангела' },
    { key: 'value', header: 'Время уведомления' },
    { key: 'validation', header: 'Имя Ангела' },
    { key: 'message', header: 'Ситуация' },
    { key: 'actions', header: 'Удалить' }, // New column for delete action
  ];

  // Sort the timeData based on the value (time)
  const sortData = (data, order) => {
    return data.sort((a, b) => {
      const [hoursA, minutesA] = a.value.split(':').map(Number);
      const [hoursB, minutesB] = b.value.split(':').map(Number);

      if (order === 'asc') {
        return hoursA !== hoursB ? hoursA - hoursB : minutesA - minutesB;
      } else {
        return hoursA !== hoursB ? hoursB - hoursA : minutesB - minutesA;
      }
    });
  };

  // Handle sorting when the header is clicked
  const handleSort = () => {
    const newSortOrder = sortOrder === 'asc' ? 'desc' : 'asc';
    setSortOrder(newSortOrder);
    setTimeData(sortData([...timeData], newSortOrder)); // Sort and update the timeData
  };

  // Filter the data based on the filterValue
  const filteredData = timeData.filter((entry) =>
    entry.value.includes(filterValue)
  );

  return (
    <div>
      <div style={{ marginBottom: '20px' }}>
        <TextInput
          id="time-filter"
          labelText="Фильтр по времени"
          placeholder="Ввведите время (пример, 12:34)"
          value={filterValue}
          onChange={(e) => setFilterValue(e.target.value)}
        />
      </div>

      {filteredData.length > 0 ? (
        <TableContainer title="Scheduled Times">
          <DataTable rows={filteredData} headers={headers} isSortable>
            {({
              rows,
              headers,
              getHeaderProps,
              getRowProps,
              getTableProps,
            }) => (
              <Table {...getTableProps()}>
                <TableHead>
                  <TableRow>
                    {headers.map((header) => (
                      <TableHeader
                        key={header.key}
                        {...getHeaderProps({ header })}
                        onClick={header.key === 'value' ? handleSort : undefined} // Attach sorting to 'value' header
                        style={{ cursor: header.key === 'value' ? 'pointer' : 'default' }}
                      >
                        {header.header}
                      </TableHeader>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.map((row) => (
                    <TableRow key={row.id} {...getRowProps({ row })}>
                      {row.cells.map((cell) => (
                        <TableCell key={cell.id}>
                          {cell.value === 'delete' ? (
                            <TrashCan
                              style={{ cursor: 'pointer' }}
                              onClick={() => deleteEntry(row.id)}
                            />
                          ) : (
                            cell.value
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </DataTable>
          <Button onClick={downloadJson} style={{ marginTop: '20px' }}>Download JSON</Button>
        </TableContainer>
      ) : (
        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <p>No data found</p>
        </div>
      )}
    </div>
  );
};

export default TimeTable;